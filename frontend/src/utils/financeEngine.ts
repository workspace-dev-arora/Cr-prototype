import type {
  AlertItem,
  AssistantMessage,
  DashboardSummary,
  ForecastPoint,
  Language,
  PersonaProfile,
  ProjectedBalancePoint,
  RecommendationItem,
  RiskLevel,
  SimulateInput,
  SimulateResult,
  WeatherForecastDay,
} from "../types/api";

const EWMA_ALPHA = 0.3;

/** Format integer paise as Indian Rupee currency string (e.g. 120000 -> ₹1,200). */
export function formatINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  const absFormatted = Math.abs(rupees).toLocaleString("en-IN");
  return rupees < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function computeWeatherMultiplier(day: WeatherForecastDay, weatherOffline: boolean): {
  factor: number;
  status: "live" | "fallback_neutral";
  reasonEn: string;
  reasonHi: string;
} {
  if (weatherOffline) {
    return {
      factor: 1.0,
      status: "fallback_neutral",
      reasonEn: "Weather API unavailable — neutral 1.0x fallback applied",
      reasonHi: "मौसम सेवा उपलब्ध नहीं — सामान्य 1.0x अनुमान लागू",
    };
  }
  if (day.rain_probability_pct > 70 || day.precipitation_mm > 10) {
    return {
      factor: 0.5,
      status: "live",
      reasonEn: `${day.summary_en} (${day.rain_probability_pct}% rain) -> 0.5x`,
      reasonHi: `${day.summary_hi} (${day.rain_probability_pct}% बारिश) -> 0.5x`,
    };
  }
  if (day.heat_index_c > 42) {
    return {
      factor: 0.7,
      status: "live",
      reasonEn: `${day.summary_en} (${day.heat_index_c}°C) -> 0.7x`,
      reasonHi: `${day.summary_hi} (${day.heat_index_c}°C) -> 0.7x`,
    };
  }
  return {
    factor: 1.0,
    status: "live",
    reasonEn: `${day.summary_en} -> 1.0x`,
    reasonHi: `${day.summary_hi} -> 1.0x`,
  };
}

function ewmaWeekdayBaselines(persona: PersonaProfile): {
  byWeekday: number[];
  overallMean: number;
  residualSigma: number;
  distinctDays: number;
} {
  const recent = persona.income_entries.slice(0, 28);
  const distinctDays = new Set(persona.income_entries.map((e) => e.date)).size;

  const grouped: number[][] = [[], [], [], [], [], [], []];
  for (const entry of recent) {
    const wd = new Date(`${entry.date}T00:00:00Z`).getUTCDay();
    grouped[wd].push(entry.amount_paise);
  }

  const allValues = recent.map((e) => e.amount_paise);
  const observedMean =
    allValues.length > 0
      ? allValues.reduce((sum, v) => sum + v, 0) / allValues.length
      : persona.cohort_daily_prior_paise;

  const byWeekday = grouped.map((vals) => {
    if (vals.length === 0) return observedMean;
    // vals are newest-first; iterate oldest -> newest for EWMA
    const chronological = [...vals].reverse();
    let ewma = chronological[0];
    for (let i = 1; i < chronological.length; i++) {
      ewma = EWMA_ALPHA * chronological[i] + (1 - EWMA_ALPHA) * ewma;
    }
    return ewma;
  });

  // Blend with cohort prior when history < 14 days (TR-02, TC-005)
  const confidenceWeight = Math.min(1, distinctDays / 14);
  const blended = byWeekday.map((v) =>
    distinctDays < 14
      ? confidenceWeight * v + (1 - confidenceWeight) * persona.cohort_daily_prior_paise
      : v,
  );

  // Estimate residual std-dev; widen uncertainty when history is sparse
  const variance =
    allValues.length > 1
      ? allValues.reduce((acc, v) => acc + (v - observedMean) ** 2, 0) / (allValues.length - 1)
      : (persona.cohort_daily_prior_paise * 0.28) ** 2;
  const baseSigma = Math.sqrt(variance);
  const residualSigma = distinctDays < 14 ? Math.max(baseSigma * 1.45, 18000) : Math.max(baseSigma, 11000);

  return {
    byWeekday: blended,
    overallMean:
      distinctDays < 14
        ? confidenceWeight * observedMean + (1 - confidenceWeight) * persona.cohort_daily_prior_paise
        : observedMean,
    residualSigma,
    distinctDays,
  };
}

export function calculateDailyEssentialSpend(persona: PersonaProfile): number {
  const recentExpenses = persona.expense_entries.slice(0, 28);
  const byDay = new Map<string, number>();
  for (const exp of recentExpenses) {
    byDay.set(exp.date, (byDay.get(exp.date) ?? 0) + exp.amount_paise);
  }
  const dayTotals = Array.from(byDay.values());
  const meanVariable =
    dayTotals.length > 0 ? dayTotals.reduce((a, b) => a + b, 0) / dayTotals.length : 0;
  return Math.round(persona.fixed_monthly_cost_paise / 30 + meanVariable);
}

export function calculateSafetyRunway(
  savingsBalancePaise: number,
  dailyEssentialSpendPaise: number,
): number | null {
  if (dailyEssentialSpendPaise <= 0) return null;
  if (savingsBalancePaise <= 0) return 0;
  return Number((savingsBalancePaise / dailyEssentialSpendPaise).toFixed(1));
}

export function classifyRisk(
  runwayDays: number | null,
  shortfallPaise: number,
  savingsBalancePaise: number,
): RiskLevel {
  if (runwayDays !== null && runwayDays < 3) return "high";
  if (savingsBalancePaise > 0 && shortfallPaise > 0.5 * savingsBalancePaise) return "high";
  if (savingsBalancePaise === 0 && shortfallPaise > 0) return "high";
  if (runwayDays !== null && runwayDays <= 7) return "medium";
  return "low";
}

export function buildRecommendations(params: {
  persona: PersonaProfile;
  runwayDays: number | null;
  shortfallPaise: number;
  expected14dSurplusPaise: number;
  hasWeatherAlert: boolean;
}): RecommendationItem[] {
  const { persona, runwayDays, shortfallPaise, expected14dSurplusPaise, hasWeatherAlert } = params;
  const recs: RecommendationItem[] = [];

  // 1. Savings-first micro-savings when forecast surplus exists and runway < 7 days (Section 5.5)
  if (expected14dSurplusPaise > 0 && (runwayDays === null || runwayDays < 7)) {
    const dailySurplus = Math.round(expected14dSurplusPaise / 14);
    const suggestedDaily = Math.min(
      Math.max(2000, Math.round(dailySurplus * 0.1)),
      persona.daily_savings_cap_paise,
    );
    recs.push({
      id: "rec_micro_save",
      kind: "save",
      is_mock_partner: false,
      priority_rank: 1,
      amount_paise: suggestedDaily,
      title_en: `Save ${formatINR(suggestedDaily)}/day into Safety Pot`,
      title_hi: `सेफ्टी पॉट में रोज़ ${formatINR(suggestedDaily)} बचाएं`,
      reason_en: `Your runway (${runwayDays ?? "∞"}d) is under 7 days, and your 14-day forecast shows surplus capacity.`,
      reason_hi: `आपका सेफ्टी रनवे (${runwayDays ?? "∞"} दिन) 7 दिन से कम है, और अगले 14 दिन में बचत की गुंजाइश है।`,
      terms_note_en: `Capped at 10% of forecast surplus and your ${formatINR(persona.daily_savings_cap_paise)}/day limit.`,
      terms_note_hi: `अनुमानित सरप्लस के 10% और आपकी ${formatINR(persona.daily_savings_cap_paise)}/दिन सीमा के अंदर।`,
    });
  }

  // 2. Savings-first vs Credit ordering (TC-008 & TC-009)
  if (shortfallPaise > 0 && shortfallPaise <= persona.savings_balance_paise) {
    recs.push({
      id: "rec_use_savings",
      kind: "save",
      is_mock_partner: false,
      priority_rank: 1,
      amount_paise: shortfallPaise,
      title_en: `Use ${formatINR(shortfallPaise)} from your savings buffer`,
      title_hi: `अपनी बचत से ${formatINR(shortfallPaise)} का उपयोग करें`,
      reason_en: "Your current savings cover this shortfall — no borrowing needed.",
      reason_hi: "आपकी मौजूदा बचत इस कमी को पूरा करती है — कर्ज़ लेने की ज़रूरत नहीं।",
      terms_note_en: "Savings-first principle: avoid interest costs whenever your buffer covers the gap.",
      terms_note_hi: "बचत-प्रथम नियम: जब बचत काफी हो, तब ब्याज वाले कर्ज़ से बचें।",
    });
  } else if (shortfallPaise > persona.savings_balance_paise) {
    const gap = shortfallPaise - persona.savings_balance_paise;
    recs.push({
      id: "rec_partner_credit_mock",
      kind: "credit",
      is_mock_partner: true,
      priority_rank: 2,
      amount_paise: gap,
      title_en: `Emergency Credit Bridge up to ${formatINR(gap)}`,
      title_hi: `${formatINR(gap)} तक इमरजेंसी क्रेडिट विकल्प`,
      reason_en: `Projected gap (${formatINR(shortfallPaise)}) exceeds your ${formatINR(persona.savings_balance_paise)} savings buffer.`,
      reason_hi: `अनुमानित कमी (${formatINR(shortfallPaise)}) आपकी ${formatINR(persona.savings_balance_paise)} बचत से अधिक है।`,
      terms_note_en: "DEMO MOCK • Not a loan approval. Subject to RBI-regulated partner eligibility & terms.",
      terms_note_hi: "डेमो मॉक • यह लोन स्वीकृति नहीं है। पार्टनर नियम व पात्रता लागू।",
    });
  }

  // 3. Weather trigger cover (if severe weather forecast)
  if (hasWeatherAlert) {
    recs.push({
      id: "rec_weather_cover_mock",
      kind: "insurance",
      is_mock_partner: true,
      priority_rank: 3,
      amount_paise: 4900,
      title_en: "7-Day Weather Disruption Cover (₹49 indicative)",
      title_hi: "7-दिन मौसम सुरक्षा कवर (₹49 सांकेतिक)",
      reason_en: "Upcoming rain/heat alert could reduce shift hours by 30–50%.",
      reason_hi: "आने वाली बारिश/लू से शिफ्ट कमाई 30–50% घट सकती है।",
      terms_note_en: "DEMO MOCK • Indicative only; not insurance issuance or claim guarantee (IRDAI partner required).",
      terms_note_hi: "डेमो मॉक • केवल सांकेतिक सुझाव; बीमा पॉलिसी या क्लेम गारंटी नहीं।",
    });
  }

  // 4. Accident / vehicle cover if unprotected
  if (!persona.has_vehicle_cover) {
    recs.push({
      id: "rec_vehicle_cover_mock",
      kind: "insurance",
      is_mock_partner: true,
      priority_rank: 4,
      amount_paise: 9900,
      title_en: "Monthly Two-Wheeler & Accident Cover",
      title_hi: "मासिक टू-व्हीलर और दुर्घटना कवर",
      reason_en: "No active vehicle/accident cover recorded in profile; breakdowns cause high downtime loss.",
      reason_hi: "प्रोफ़ाइल में वाहन/दुर्घटना कवर दर्ज नहीं है; खराबी से काम बंद होने का जोखिम अधिक है।",
      terms_note_en: "DEMO MOCK • Non-transactional demo card. Subject to licensed insurer terms.",
      terms_note_hi: "डेमो मॉक • गैर-लेनदेन डेमो कार्ड। लाइसेंस प्राप्त बीमाकर्ता की शर्तें लागू।",
    });
  }

  return recs.sort((a, b) => a.priority_rank - b.priority_rank);
}

export function buildDashboardSummary(
  persona: PersonaProfile,
  weatherOffline = false,
): DashboardSummary {
  const { byWeekday, overallMean, residualSigma, distinctDays } = ewmaWeekdayBaselines(persona);
  const dailyEssentialSpend = calculateDailyEssentialSpend(persona);
  const isSparse = distinctDays < 14;

  const forecast: ForecastPoint[] = persona.weather_14d.map((wDay) => {
    const wd = new Date(`${wDay.date}T00:00:00Z`).getUTCDay();
    const baseline = byWeekday[wd] ?? overallMean;
    const weather = computeWeatherMultiplier(wDay, weatherOffline);
    const expected = Math.max(0, Math.round(baseline * weather.factor));
    const p10 = Math.max(0, Math.round(expected - 1.28 * residualSigma));
    const p90 = Math.max(expected, Math.round(expected + 1.28 * residualSigma));

    return {
      date: wDay.date,
      label: formatShortDate(wDay.date),
      expected_paise: expected,
      p10_paise: p10,
      p90_paise: p90,
      weather_factor: weather.factor,
      weather_signal_status: weather.status,
      weather_reason_en: weather.reasonEn,
      weather_reason_hi: weather.reasonHi,
    };
  });

  const expected14dIncome = forecast.reduce((s, d) => s + d.expected_paise, 0);
  const expected14dSpend = dailyEssentialSpend * 14;
  const shortfall = Math.max(0, expected14dSpend - expected14dIncome);
  const surplus = Math.max(0, expected14dIncome - expected14dSpend);

  const runwayDays = calculateSafetyRunway(persona.savings_balance_paise, dailyEssentialSpend);
  const riskLevel = classifyRisk(runwayDays, shortfall, persona.savings_balance_paise);

  const alerts: AlertItem[] = [];
  const severeDays = forecast
    .map((pt, idx) => ({ pt, dayAhead: idx + 1 }))
    .filter(({ pt }) => pt.weather_factor < 1.0);

  if (severeDays.length > 0) {
    const first = severeDays[0];
    const totalWeatherLoss = severeDays.reduce((sum, item) => {
      const normalDay = Math.round(item.pt.expected_paise / item.pt.weather_factor);
      return sum + Math.max(0, normalDay - item.pt.expected_paise);
    }, 0);

    alerts.push({
      id: "alert_weather_dip",
      type: "weather_dip",
      severity: first.pt.weather_factor <= 0.5 ? "high" : "medium",
      days_ahead: first.dayAhead,
      expected_loss_paise: totalWeatherLoss,
      title_en: `Weather dip in ${first.dayAhead} days (${persona.city})`,
      title_hi: `${first.dayAhead} दिन बाद मौसम से कमाई में गिरावट (${persona.city})`,
      reason_en: first.pt.weather_reason_en,
      reason_hi: first.pt.weather_reason_hi,
      action_en: "Build a small buffer today or review weather cover in Action Plan.",
      action_hi: "आज थोड़ी बचत अलग रखें या एक्शन प्लान में मौसम कवर देखें।",
    });
  }

  if (runwayDays !== null && runwayDays < 7) {
    alerts.push({
      id: "alert_low_runway",
      type: "low_runway",
      severity: runwayDays < 3 ? "high" : "medium",
      days_ahead: 0,
      expected_loss_paise: Math.max(0, 7 * dailyEssentialSpend - persona.savings_balance_paise),
      title_en:
        runwayDays < 3
          ? `Critical runway: ${runwayDays} days left`
          : `Low runway buffer: ${runwayDays} days`,
      title_hi:
        runwayDays < 3
          ? `गंभीर चेतावनी: केवल ${runwayDays} दिन का रनवे`
          : `कम बचत बफर: ${runwayDays} दिन का रनवे`,
      reason_en: `Essential spend is ${formatINR(dailyEssentialSpend)}/day against ${formatINR(persona.savings_balance_paise)} savings.`,
      reason_hi: `रोज़ का ज़रूरी खर्च ${formatINR(dailyEssentialSpend)} है और बचत ${formatINR(persona.savings_balance_paise)} है।`,
      action_en: "Try adding ₹100–₹150/day when shift surplus is positive.",
      action_hi: "अच्छी शिफ्ट वाले दिन ₹100–₹150 सेफ्टी पॉट में जोड़ें।",
    });
  }

  if (isSparse) {
    alerts.push({
      id: "alert_sparse_history",
      type: "sparse_history",
      severity: "low",
      days_ahead: 0,
      expected_loss_paise: 0,
      title_en: `Early estimate (${distinctDays}/14 days logged)`,
      title_hi: `प्रारंभिक अनुमान (${distinctDays}/14 दिन दर्ज)`,
      reason_en: "Blended with synthetic delivery cohort prior until 14 days of personal history are logged.",
      reason_hi: "14 दिन का डेटा पूरा होने तक कोहोर्ट औसत के साथ मिलाकर अनुमान दिखाया जा रहा है।",
      action_en: "Log 4 more days to tighten your p10–p90 confidence band.",
      action_hi: "सटीक अनुमान के लिए कुछ और दिनों की कमाई दर्ज करें।",
    });
  }

  const recommendations = buildRecommendations({
    persona,
    runwayDays,
    shortfallPaise: shortfall,
    expected14dSurplusPaise: surplus,
    hasWeatherAlert: severeDays.length > 0,
  });

  return {
    currency: "INR",
    history_days: distinctDays,
    is_sparse_history: isSparse,
    daily_essential_spend_paise: dailyEssentialSpend,
    baseline_daily_income_paise: Math.round(overallMean),
    savings_balance_paise: persona.savings_balance_paise,
    safety_runway_days: runwayDays,
    risk_level: riskLevel,
    expected_14d_income_paise: expected14dIncome,
    expected_14d_spend_paise: expected14dSpend,
    expected_shortfall_paise: shortfall,
    forecast,
    active_alerts: alerts,
    recommendations,
  };
}

export function runShockSimulation(
  persona: PersonaProfile,
  summary: DashboardSummary,
  input: SimulateInput,
): SimulateResult {
  // Pure simulation: copy balance without mutating persona ledger (Section 8.4)
  let baseBalance = persona.savings_balance_paise;
  let simBalance = persona.savings_balance_paise;
  let firstNegativeDay: number | null = null;
  let lowestSimBalance = simBalance;

  const projected: ProjectedBalancePoint[] = [];

  summary.forecast.forEach((dayPoint, idx) => {
    const dayNum = idx + 1;
    const baseIncome = dayPoint.expected_paise;
    let simIncome = baseIncome;
    let oneTimeOutflow = 0;

    if (input.scenario === "bike_breakdown") {
      if (dayNum <= input.downtime_days) simIncome = 0;
      if (dayNum === 1) oneTimeOutflow = input.repair_cost_paise;
    } else if (input.scenario === "income_drop") {
      if (dayNum <= input.duration_days) {
        simIncome = Math.round(baseIncome * Math.max(0, 1 - input.percent / 100));
      }
    } else if (input.scenario === "unexpected_expense") {
      if (dayNum === 1) oneTimeOutflow = input.amount_paise;
    } else if (input.scenario === "illness") {
      if (dayNum <= input.idle_days) simIncome = 0;
      if (dayNum === 1) oneTimeOutflow = input.medical_cost_paise;
    }

    baseBalance += baseIncome - summary.daily_essential_spend_paise;
    simBalance += simIncome - summary.daily_essential_spend_paise - oneTimeOutflow;

    if (simBalance < 0 && firstNegativeDay === null) {
      firstNegativeDay = dayNum;
    }
    if (simBalance < lowestSimBalance) {
      lowestSimBalance = simBalance;
    }

    projected.push({
      day: dayNum,
      date: dayPoint.date,
      label: dayPoint.label,
      baseline_balance_paise: baseBalance,
      simulated_balance_paise: simBalance,
    });
  });

  const oneTimeShockCost =
    input.scenario === "bike_breakdown"
      ? input.repair_cost_paise
      : input.scenario === "unexpected_expense"
        ? input.amount_paise
        : input.scenario === "illness"
          ? input.medical_cost_paise
          : 0;

  const postShockSavings = Math.max(0, persona.savings_balance_paise - oneTimeShockCost);
  const runwayBefore = summary.safety_runway_days;
  const runwayAfter =
    summary.daily_essential_spend_paise > 0
      ? Number(
          Math.max(
            0,
            (postShockSavings -
              (input.scenario === "bike_breakdown"
                ? input.downtime_days * summary.daily_essential_spend_paise
                : input.scenario === "illness"
                  ? input.idle_days * summary.daily_essential_spend_paise
                  : 0)) /
              summary.daily_essential_spend_paise,
          ).toFixed(1),
        )
      : null;

  const shortfallPaise = Math.max(0, -lowestSimBalance);
  const rankedActions = buildRecommendations({
    persona,
    runwayDays: runwayAfter,
    shortfallPaise,
    expected14dSurplusPaise: 0,
    hasWeatherAlert: summary.active_alerts.some((a) => a.type === "weather_dip"),
  });

  return {
    runway_before_days: runwayBefore,
    runway_after_days: runwayAfter,
    shortfall_paise: shortfallPaise,
    first_negative_day: firstNegativeDay,
    projected_balance: projected,
    ranked_actions: rankedActions,
  };
}

function enforceWordLimit(text: string, maxWords = 120): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords - 1).join(" ")}…`;
}

export function generateAssistantReply(params: {
  question: string;
  language: Language;
  persona: PersonaProfile;
  summary: DashboardSummary;
  llmOffline: boolean;
}): AssistantMessage {
  const { question, language, persona, summary, llmOffline } = params;
  const qLower = question.toLowerCase();

  // De-identified structured context preview (TR-04, TC-014 — no name or phone)
  const sanitizedContext = JSON.stringify({
    city: persona.city,
    work_type: persona.work_type,
    runway_days: summary.safety_runway_days,
    risk_level: summary.risk_level,
    savings_paise: summary.savings_balance_paise,
    daily_spend_paise: summary.daily_essential_spend_paise,
    expected_14d_income_paise: summary.expected_14d_income_paise,
    alerts_count: summary.active_alerts.length,
  });

  const weatherAlert = summary.active_alerts.find((a) => a.type === "weather_dip");
  let rawAnswer = "";

  if (llmOffline) {
    rawAnswer =
      language === "hi"
        ? `ऑफलाइन सारांश: आपका सेफ्टी रनवे ${summary.safety_runway_days ?? "असीमित"} दिन है (जोखिम: ${summary.risk_level})। आपकी बचत ${formatINR(summary.savings_balance_paise)} और रोज़ का ज़रूरी खर्च ${formatINR(summary.daily_essential_spend_paise)} है। ${weatherAlert ? weatherAlert.title_hi + "।" : "अभी कोई बड़ा मौसम अलर्ट नहीं है।"} पहले बचत बढ़ाना सबसे सुरक्षित कदम है।`
        : `Offline summary: Your Safety Runway is ${summary.safety_runway_days ?? "uncapped"} days (${summary.risk_level} risk). Savings stand at ${formatINR(summary.savings_balance_paise)} against ${formatINR(summary.daily_essential_spend_paise)}/day essential spend. ${weatherAlert ? weatherAlert.title_en + "." : "No severe weather alert currently."} Building your savings buffer remains the safest first step.`;
  } else if (
    qLower.includes("kam") ||
    qLower.includes("dip") ||
    qLower.includes("weather") ||
    qLower.includes("barish") ||
    qLower.includes("next week") ||
    qLower.includes("agle hafte")
  ) {
    rawAnswer =
      language === "hi"
        ? weatherAlert
          ? `आपके 14-दिन के अनुमान के मुताबिक ${weatherAlert.title_hi} के कारण कमाई में लगभग ${formatINR(weatherAlert.expected_loss_paise)} की कमी आ सकती है। अभी आपका रनवे ${summary.safety_runway_days ?? "∞"} दिन है। सुझाव: अच्छी कमाई वाले दिनों में ${formatINR(persona.daily_savings_cap_paise)} तक सेफ्टी पॉट में जोड़ें ताकि खर्च न अटके।`
          : `अगले 14 दिनों में अनुमानित कुल कमाई ${formatINR(summary.expected_14d_income_paise)} और ज़रूरी खर्च ${formatINR(summary.expected_14d_spend_paise)} है। कोई बड़ा मौसम झटका नहीं दिख रहा, फिर भी ${summary.safety_runway_days ?? "∞"} दिन का रनवे बढ़ाने के लिए रोज़ थोड़ी बचत जारी रखें।`
        : weatherAlert
          ? `Based on your 14-day forecast, ${weatherAlert.title_en} may reduce earnings by about ${formatINR(weatherAlert.expected_loss_paise)}. With ${summary.safety_runway_days ?? "uncapped"} runway days, setting aside up to ${formatINR(persona.daily_savings_cap_paise)} on strong shift days can cushion the dip.`
          : `Your 14-day forecast projects ${formatINR(summary.expected_14d_income_paise)} against ${formatINR(summary.expected_14d_spend_paise)} essential spend. No severe weather dip is flagged; keep building from your ${summary.safety_runway_days ?? "uncapped"}-day runway.`;
  } else if (
    qLower.includes("bike") ||
    qLower.includes("breakdown") ||
    qLower.includes("kharab") ||
    qLower.includes("loan") ||
    qLower.includes("credit")
  ) {
    const est3dLoss = summary.baseline_daily_income_paise * 3 + 350000;
    rawAnswer =
      language === "hi"
        ? `यदि 3 दिन वाहन बंद रहे और ₹3,500 मरम्मत लगे, तो कुल असर लगभग ${formatINR(est3dLoss)} होगा। आपकी बचत ${formatINR(persona.savings_balance_paise)} है। नियम के अनुसार पहले बचत का उपयोग करें; केवल कमी पड़ने पर ही डेमो पार्टनर क्रेडिट विकल्प देखें (स्वीकृति पार्टनर शर्तों पर निर्भर है)।`
        : `A 3-day breakdown with a ₹3,500 repair puts roughly ${formatINR(est3dLoss)} pressure on cash flow against ${formatINR(persona.savings_balance_paise)} savings. Use savings first; any emergency credit option shown in Action Plan is a demo mock subject to partner approval and terms.`;
  } else {
    rawAnswer =
      language === "hi"
        ? `आपका सेफ्टी रनवे ${summary.safety_runway_days ?? "∞"} दिन है और जोखिम स्तर "${summary.risk_level}" है। अगले 14 दिन में अनुमानित कमाई ${formatINR(summary.expected_14d_income_paise)} है। रोज़ ${formatINR(summary.daily_essential_spend_paise)} ज़रूरी खर्च के लिए ${formatINR(Math.min(10000, persona.daily_savings_cap_paise))} की छोटी दैनिक बचत से आपका बफर तेज़ी से मजबूत होगा।`
        : `Your Safety Runway is ${summary.safety_runway_days ?? "uncapped"} days (${summary.risk_level} risk). Expected 14-day earnings are ${formatINR(summary.expected_14d_income_paise)} vs ${formatINR(summary.daily_essential_spend_paise)}/day essential spend. Consistent daily micro-savings up to ${formatINR(persona.daily_savings_cap_paise)} is your safest first action.`;
  }

  const boundedText = enforceWordLimit(rawAnswer, 120);
  const wordCount = boundedText.split(/\s+/).filter(Boolean).length;

  return {
    id: `asst_${Date.now()}`,
    sender: "assistant",
    text: boundedText,
    language,
    word_count: wordCount,
    used_fallback: llmOffline,
    redacted_context_preview: sanitizedContext,
    disclaimer:
      language === "hi"
        ? "यह अनुमान है, गारंटीड आय नहीं। क्रेडिट/बीमा विकल्प डेमो मॉक हैं और पार्टनर शर्तों के अधीन हैं।"
        : "Estimate only, not guaranteed earnings. Credit/insurance options are demo mocks subject to partner terms.",
  };
}
