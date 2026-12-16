import type { Language } from "../types/api";

export const UI_COPY: Record<
  Language,
  {
    tagline: string;
    tabs: {
      overview: string;
      simulator: string;
      actions: string;
      ledger: string;
      assistant: string;
    };
    personaBarLabel: string;
    demoTag: string;
    onboardBtn: string;
    replaySplash: string;
    consentBlockedTitle: string;
    consentBlockedBody: string;
    grantConsentBtn: string;
    quickIncomeBtn: string;
    quickExpenseBtn: string;
    estimateFooter: string;
  }
> = {
  en: {
    tagline: "Financial Safety Net",
    tabs: {
      overview: "Overview",
      simulator: "Simulator",
      actions: "Action Plan",
      ledger: "Ledger",
      assistant: "Sahayak",
    },
    personaBarLabel: "Demo Worker Profile",
    demoTag: "Synthetic MVP Demo",
    onboardBtn: "Profile & Consent",
    replaySplash: "Replay Intro",
    consentBlockedTitle: "Explicit consent required before financial calculations",
    consentBlockedBody:
      "Per SHIFTGUARD privacy policy (FR-02), income forecasts, Safety Runway, and recommendations remain locked until you grant consent.",
    grantConsentBtn: "Review & Grant Consent",
    quickIncomeBtn: "+ Log Income",
    quickExpenseBtn: "+ Log Expense",
    estimateFooter:
      "SHIFTGUARD forecasts are estimates, not guaranteed earnings. Credit and insurance options shown here are non-transactional MVP mocks.",
  },
  hi: {
    tagline: "वित्तीय सुरक्षा कवच",
    tabs: {
      overview: "सारांश",
      simulator: "सिम्युलेटर",
      actions: "एक्शन प्लान",
      ledger: "खाता बही",
      assistant: "सहायक",
    },
    personaBarLabel: "डेमो वर्कर प्रोफ़ाइल",
    demoTag: "सिंथेटिक MVP डेमो",
    onboardBtn: "प्रोफ़ाइल व सहमति",
    replaySplash: "इंट्रो देखें",
    consentBlockedTitle: "वित्तीय गणना से पहले आपकी स्पष्ट सहमति ज़रूरी है",
    consentBlockedBody:
      "SHIFTGUARD गोपनीयता नियम (FR-02) के अनुसार, सहमति मिलने तक आय अनुमान, सेफ्टी रनवे और सलाह लॉक रहती हैं।",
    grantConsentBtn: "सहमति दें व शुरू करें",
    quickIncomeBtn: "+ कमाई जोड़ें",
    quickExpenseBtn: "+ खर्च जोड़ें",
    estimateFooter:
      "SHIFTGUARD के पूर्वानुमान केवल अनुमान हैं, गारंटीड आय नहीं। क्रेडिट और बीमा विकल्प MVP में केवल डेमो मॉक हैं।",
  },
};
