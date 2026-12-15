export type Language = "en" | "hi";

interface Messages {
  tagline: string;
  mvpBadge: string;
  welcomeTitle: string;
  welcomeBody: string;
  estimateDisclaimer: string;
}

export const MESSAGES: Record<Language, Messages> = {
  en: {
    tagline: "AI-Powered Financial Safety Net for Gig Workers",
    mvpBadge: "Hackathon MVP • Synthetic Demo Mode",
    welcomeTitle: "Prepare before an income shock hits",
    welcomeBody:
      "Track daily earnings in seconds, monitor your Safety Runway, simulate breakdowns, and get savings-first guidance.",
    estimateDisclaimer:
      "Note: Forecasts are estimates, not guaranteed income. Partner credit and insurance cards are demo mocks only.",
  },
  hi: {
    tagline: "गिग वर्कर्स के लिए AI-आधारित वित्तीय सुरक्षा कवच",
    mvpBadge: "हैकथॉन MVP • सिंथेटिक डेमो मोड",
    welcomeTitle: "आर्थिक झटके से पहले तैयारी करें",
    welcomeBody:
      "कुछ सेकंड में रोज़ की कमाई दर्ज करें, सेफ्टी रनवे देखें, रिपेयर/ब्रेकडाउन सिम्युलेट करें और बचत-प्राथमिक सलाह पाएं।",
    estimateDisclaimer:
      "ध्यान दें: पूर्वानुमान केवल अनुमान हैं, गारंटीड आय नहीं। क्रेडिट व बीमा विकल्प MVP में केवल डेमो मॉक हैं।",
  },
};
