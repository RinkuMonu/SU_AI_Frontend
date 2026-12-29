// Distinct visual layout archetypes & localized UI labels for AI Website Builder

export type LayoutVariantId =
  | "dark_tech"
  | "editorial_luxury"
  | "organic_earth"
  | "vibrant_bistro"
  | "minimal_studio"
  | "bold_commerce";

export interface LayoutOptionMeta {
  id: LayoutVariantId;
  label: string;
  desc: string;
  previewBg: string;
  previewAccent: string;
}

export const LAYOUT_OPTIONS: LayoutOptionMeta[] = [
  { id: "dark_tech", label: "Dark Tech", desc: "Cyber obsidian & glowing glass", previewBg: "#090d16", previewAccent: "#38BDF8" },
  { id: "editorial_luxury", label: "Editorial Luxury", desc: "Warm ivory serif & full-bleed hero", previewBg: "#faf7f2", previewAccent: "#92400E" },
  { id: "organic_earth", label: "Organic Earth", desc: "Sage surfaces & rounded bento", previewBg: "#f4f7f2", previewAccent: "#15803D" },
  { id: "vibrant_bistro", label: "Vibrant Bistro", desc: "Warm appetite showcase & cards", previewBg: "#fffaf5", previewAccent: "#C2410C" },
  { id: "minimal_studio", label: "Minimal Studio", desc: "Pure white Swiss typographic grid", previewBg: "#ffffff", previewAccent: "#2563EB" },
  { id: "bold_commerce", label: "Bold Commerce", desc: "Gradient header & high-contrast shop", previewBg: "#f8fafc", previewAccent: "#7C3AED" },
];

export interface DesignSurfaceTokens {
  variant: LayoutVariantId;
  isDark: boolean;
  bodyClass: string;
  navClass: string;
  navLinkClass: string;
  navLinkInactiveClass: string;
  headingColorClass: string;
  mutedColorClass: string;
  sectionAltBgClass: string;
  sectionBaseBgClass: string;
  cardClass: string;
  borderClass: string;
  cardRadiusClass: string;
  badgeClass: string;
  footerClass: string;
  inputClass: string;
}

export function resolveSiteLayoutVariant(
  theme: Record<string, any> = {},
  category: string = "",
  templateId: string = "",
  templateName: string = ""
): LayoutVariantId {
  const explicit = (theme.layout_variant || theme.layoutVariant || "").toString().trim() as LayoutVariantId;
  if (LAYOUT_OPTIONS.some((o) => o.id === explicit)) return explicit;

  const combined = `${category} ${templateId} ${templateName}`.toLowerCase();
  const c = category.toLowerCase();

  let choices: LayoutVariantId[] = ["minimal_studio", "bold_commerce", "editorial_luxury"];
  if (/\b(server|cloud|host|software|saas|ai|tech|cyber|gym|fitness|sport)\b/.test(combined)) {
    choices = ["dark_tech", "minimal_studio", "bold_commerce"];
  } else if (/(jewel|gold|diamond|bridal|luxury|fashion|boutique|salon|spa|real estate|villa|architect)/.test(combined)) {
    choices = ["editorial_luxury", "minimal_studio", "dark_tech"];
  } else if (/(flower|florist|bloom|farm|resort|yoga|ayurveda|organic|wellness|nature)/.test(combined)) {
    choices = ["organic_earth", "editorial_luxury", "minimal_studio"];
  } else if (/(sweet|mithai|bakery|cake|restaurant|cafe|bistro|food|dining|coffee|korean)/.test(combined)) {
    choices = ["vibrant_bistro", "editorial_luxury", "bold_commerce"];
  } else if (/(stationery|book|grocery|kirana|shoe|footwear|electronic|mobile|auto|shop|store)/.test(combined)) {
    choices = ["bold_commerce", "minimal_studio", "dark_tech"];
  } else if (c) {
    let hash = 0;
    for (let i = 0; i < c.length; i++) hash = (hash * 31 + c.charCodeAt(i)) >>> 0;
    const all: LayoutVariantId[] = LAYOUT_OPTIONS.map((o) => o.id);
    choices = [all[hash % all.length], all[(hash + 2) % all.length], all[(hash + 4) % all.length]];
  }

  if (templateId.endsWith("-2") || /minimal|clean|classic/.test(combined)) return choices[1];
  if (templateId.endsWith("-3") || /bold|urban|modern/.test(combined)) return choices[2];
  return choices[0];
}

export function getDesignSurfaceTokens(variant: LayoutVariantId): DesignSurfaceTokens {
  switch (variant) {
    case "dark_tech":
      return {
        variant,
        isDark: true,
        bodyClass: "bg-[#070b14] text-slate-100",
        navClass: "bg-[#0b1120]/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/30",
        navLinkClass: "text-white bg-primary/20 border border-primary/40 font-bold",
        navLinkInactiveClass: "text-slate-300 hover:text-white hover:bg-white/5",
        headingColorClass: "text-white",
        mutedColorClass: "text-slate-300",
        sectionAltBgClass: "bg-[#0c1324] border-b border-white/10",
        sectionBaseBgClass: "bg-[#070b14] border-b border-white/10",
        cardClass: "bg-[#111a2e]/90 border border-white/10 hover:border-primary/50 shadow-lg shadow-black/30",
        borderClass: "border-white/10",
        cardRadiusClass: "rounded-2xl",
        badgeClass: "bg-primary/20 text-white border border-primary/40",
        footerClass: "bg-[#04070e] text-slate-400 border-t border-white/10",
        inputClass: "bg-[#090f1d] border-white/15 text-white placeholder:text-slate-500",
      };
    case "editorial_luxury":
      return {
        variant,
        isDark: false,
        bodyClass: "bg-[#faf7f2] text-stone-900",
        navClass: "bg-[#faf7f2]/95 backdrop-blur-md border-b border-stone-200/80",
        navLinkClass: "text-primary border-b-2 border-primary font-bold rounded-none",
        navLinkInactiveClass: "text-stone-600 hover:text-stone-900",
        headingColorClass: "text-stone-900 font-serif",
        mutedColorClass: "text-stone-600",
        sectionAltBgClass: "bg-[#f3ede2] border-b border-stone-200/70",
        sectionBaseBgClass: "bg-[#faf7f2] border-b border-stone-200/70",
        cardClass: "bg-white border border-stone-200/90 hover:border-primary/40 shadow-xs",
        borderClass: "border-stone-200/80",
        cardRadiusClass: "rounded-md",
        badgeClass: "bg-primary/10 text-primary border border-primary/25",
        footerClass: "bg-stone-950 text-stone-300 border-t border-stone-800",
        inputClass: "bg-white border-stone-300 text-stone-900 placeholder:text-stone-400",
      };
    case "organic_earth":
      return {
        variant,
        isDark: false,
        bodyClass: "bg-[#f4f7f2] text-emerald-950",
        navClass: "bg-[#f4f7f2]/95 backdrop-blur-md border-b border-emerald-900/10",
        navLinkClass: "text-white bg-primary font-bold rounded-full",
        navLinkInactiveClass: "text-emerald-900/70 hover:text-emerald-950 hover:bg-emerald-900/5 rounded-full",
        headingColorClass: "text-emerald-950",
        mutedColorClass: "text-emerald-900/70",
        sectionAltBgClass: "bg-[#eaf0e6] border-b border-emerald-900/10",
        sectionBaseBgClass: "bg-[#f4f7f2] border-b border-emerald-900/10",
        cardClass: "bg-white/95 border border-emerald-900/10 hover:shadow-xl hover:border-primary/35 shadow-sm",
        borderClass: "border-emerald-900/10",
        cardRadiusClass: "rounded-3xl",
        badgeClass: "bg-emerald-900/10 text-primary",
        footerClass: "bg-[#0d1f16] text-emerald-100/75 border-t border-emerald-900",
        inputClass: "bg-white border-emerald-900/15 text-emerald-950 placeholder:text-emerald-900/40",
      };
    case "vibrant_bistro":
      return {
        variant,
        isDark: false,
        bodyClass: "bg-[#fffaf5] text-stone-900",
        navClass: "bg-[#fffaf5]/95 backdrop-blur-md border-b border-orange-900/10 shadow-xs",
        navLinkClass: "text-primary bg-primary/12 font-bold rounded-xl",
        navLinkInactiveClass: "text-stone-700 hover:text-primary hover:bg-orange-50 rounded-xl",
        headingColorClass: "text-stone-900",
        mutedColorClass: "text-stone-600",
        sectionAltBgClass: "bg-[#fff2e6] border-b border-orange-900/10",
        sectionBaseBgClass: "bg-[#fffaf5] border-b border-orange-900/10",
        cardClass: "bg-white border border-orange-100 hover:shadow-xl hover:-translate-y-1 shadow-sm",
        borderClass: "border-orange-900/10",
        cardRadiusClass: "rounded-2xl",
        badgeClass: "bg-primary/15 text-primary",
        footerClass: "bg-[#1c100b] text-orange-100/75 border-t border-orange-950",
        inputClass: "bg-white border-orange-200 text-stone-900 placeholder:text-stone-400",
      };
    case "bold_commerce":
      return {
        variant,
        isDark: false,
        bodyClass: "bg-slate-50 text-slate-900",
        navClass: "bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs",
        navLinkClass: "text-primary bg-primary/10 font-bold rounded-lg",
        navLinkInactiveClass: "text-slate-600 hover:text-primary hover:bg-slate-100 rounded-lg",
        headingColorClass: "text-slate-900",
        mutedColorClass: "text-slate-600",
        sectionAltBgClass: "bg-slate-100/70 border-b border-slate-200/80",
        sectionBaseBgClass: "bg-white border-b border-slate-200/80",
        cardClass: "bg-white border border-slate-200 hover:border-primary/40 hover:shadow-xl shadow-xs",
        borderClass: "border-slate-200",
        cardRadiusClass: "rounded-xl",
        badgeClass: "bg-primary text-white",
        footerClass: "bg-slate-950 text-slate-400 border-t border-slate-800",
        inputClass: "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400",
      };
    case "minimal_studio":
    default:
      return {
        variant: "minimal_studio",
        isDark: false,
        bodyClass: "bg-white text-slate-900",
        navClass: "bg-white/95 backdrop-blur-md border-b border-slate-100",
        navLinkClass: "text-primary bg-primary/10 font-bold rounded-lg",
        navLinkInactiveClass: "text-slate-600 hover:text-primary hover:bg-slate-50 rounded-lg",
        headingColorClass: "text-slate-900",
        mutedColorClass: "text-slate-600",
        sectionAltBgClass: "bg-slate-50/70 border-b border-slate-100",
        sectionBaseBgClass: "bg-white border-b border-slate-100",
        cardClass: "bg-white border border-slate-200/80 hover:border-primary/35 shadow-xs",
        borderClass: "border-slate-200/80",
        cardRadiusClass: "rounded-2xl",
        badgeClass: "bg-primary/10 text-primary",
        footerClass: "bg-slate-950 text-slate-400 border-t border-slate-800",
        inputClass: "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400",
      };
  }
}

export interface SiteUiLabels {
  exploreNow: string;
  ourStory: string;
  rating: string;
  verifiedQuality: string;
  promptService: string;
  whyChooseUs: string;
  featuredOfferings: string;
  selectBtn: string;
  visualGallery: string;
  aboutPrefix: string;
  contactTitle: string;
  yourName: string;
  emailOrPhone: string;
  howCanWeHelp: string;
  sendInquiry: string;
  sentAlert: string;
  pagesAndLinks: string;
  aboutHeading: string;
  allRightsReserved: string;
  getStarted: string;
  contactToday: string;
  trustedLabel: string;
}

const UI_LABEL_PACKS: Record<string, SiteUiLabels> = {
  hi: {
    exploreNow: "अभी देखें",
    ourStory: "हमारी कहानी",
    rating: "4.9/5 रेटिंग",
    verifiedQuality: "प्रमाणित गुणवत्ता",
    promptService: "त्वरित सेवा",
    whyChooseUs: "हमें क्यों चुनें",
    featuredOfferings: "हमारी प्रमुख सेवाएं और उत्पाद",
    selectBtn: "चुनें",
    visualGallery: "गैलरी",
    aboutPrefix: "हमारे बारे में",
    contactTitle: "संपर्क करें",
    yourName: "आपका नाम",
    emailOrPhone: "ईमेल या फोन नंबर",
    howCanWeHelp: "हम आपकी क्या मदद कर सकते हैं?",
    sendInquiry: "संदेश भेजें",
    sentAlert: "आपका संदेश सफलतापूर्वक भेज दिया गया है!",
    pagesAndLinks: "पेज और लिंक",
    aboutHeading: "परिचय",
    allRightsReserved: "सर्वाधिकार सुरक्षित।",
    getStarted: "शुरू करें",
    contactToday: "आज ही संपर्क करें",
    trustedLabel: "भरोसेमंद सेवा",
  },
  hinglish: {
    exploreNow: "Abhi Dekhein",
    ourStory: "Hamari Kahani",
    rating: "4.9/5 Rating",
    verifiedQuality: "Verified Quality",
    promptService: "Fast Service",
    whyChooseUs: "Humein Kyun Chunein",
    featuredOfferings: "Hamare Best Products & Services",
    selectBtn: "Select Karein",
    visualGallery: "Photo Gallery",
    aboutPrefix: "Hamare Baare Mein",
    contactTitle: "Sampark Karein",
    yourName: "Aapka Naam",
    emailOrPhone: "Email ya Phone Number",
    howCanWeHelp: "Batayein hum aapki kya madad kar sakte hain?",
    sendInquiry: "Inquiry Bhejein",
    sentAlert: "Aapka message safaltapurvak bhej diya gaya hai!",
    pagesAndLinks: "Pages aur Links",
    aboutHeading: "Hamare Baare Mein",
    allRightsReserved: "All rights reserved.",
    getStarted: "Shuru Karein",
    contactToday: "Aaj Hi Baat Karein",
    trustedLabel: "Trusted Quality",
  },
  mr: {
    exploreNow: "आता पहा",
    ourStory: "आमची ओळख",
    rating: "4.9/5 रेटिंग",
    verifiedQuality: "खात्रीशीर गुणवत्ता",
    promptService: "जलद सेवा",
    whyChooseUs: "आम्हालाच का निवडावे",
    featuredOfferings: "आमची उत्पादने व सेवा",
    selectBtn: "निवडा",
    visualGallery: "गॅलरी",
    aboutPrefix: "आमच्याबद्दल",
    contactTitle: "संपर्क साधा",
    yourName: "तुमचे नाव",
    emailOrPhone: "ईमेल किंवा फोन नंबर",
    howCanWeHelp: "आम्ही तुमची कशी मदत करू शकतो?",
    sendInquiry: "संदेश पाठवा",
    sentAlert: "तुमचा संदेश यशस्वीरित्या पाठवला गेला आहे!",
    pagesAndLinks: "पेजेस आणि लिंक्स",
    aboutHeading: "आमच्याविषयी",
    allRightsReserved: "सर्व हक्क राखीव.",
    getStarted: "सुरू करा",
    contactToday: "आजच संपर्क साधा",
    trustedLabel: "विश्वासार्ह सेवा",
  },
  gu: {
    exploreNow: "હવે જુઓ",
    ourStory: "અમારી વાર્તા",
    rating: "4.9/5 રેટિંગ",
    verifiedQuality: "શ્રેષ્ઠ ગુણવત્તા",
    promptService: "ઝડપી સેવા",
    whyChooseUs: "અમને કેમ પસંદ કરશો",
    featuredOfferings: "અમારી વિશેષ સેવાઓ",
    selectBtn: "પસંદ કરો",
    visualGallery: "ગેલેરી",
    aboutPrefix: "અમારા વિશે",
    contactTitle: "સંપર્ક કરો",
    yourName: "તમારું નામ",
    emailOrPhone: "ઇમેઇલ અથવા ફોન",
    howCanWeHelp: "અમે તમને કેવી રીતે મદદ કરી શકીએ?",
    sendInquiry: "સંદેશ મોકલો",
    sentAlert: "તમારો સંદેશ સફળતાપૂર્વક મોકલાઈ ગયો છે!",
    pagesAndLinks: "પેજ અને લિંક્સ",
    aboutHeading: "અમારા વિશે",
    allRightsReserved: "તમામ હક્કો અનામત.",
    getStarted: "શરૂ કરો",
    contactToday: "આજે જ સંપર્ક કરો",
    trustedLabel: "વિશ્વાસપાત્ર સેવા",
  },
  pa: {
    exploreNow: "ਹੁਣੇ ਦੇਖੋ",
    ourStory: "ਸਾਡੀ ਕਹਾਣੀ",
    rating: "4.9/5 ਰੇਟਿੰਗ",
    verifiedQuality: "ਪ੍ਰਮਾਣਿਤ ਗੁਣਵੱਤਾ",
    promptService: "ਤੇਜ਼ ਸੇਵਾ",
    whyChooseUs: "ਸਾਨੂੰ ਕਿਉਂ ਚੁਣੋ",
    featuredOfferings: "ਸਾਡੀਆਂ ਪ੍ਰਮੁੱਖ ਸੇਵਾਵਾਂ",
    selectBtn: "ਚੁਣੋ",
    visualGallery: "ਗੈਲਰੀ",
    aboutPrefix: "ਸਾਡੇ ਬਾਰੇ",
    contactTitle: "ਸੰਪਰਕ ਕਰੋ",
    yourName: "ਤੁਹਾਡਾ ਨਾਮ",
    emailOrPhone: "ਈਮੇਲ ਜਾਂ ਫ਼ੋਨ",
    howCanWeHelp: "ਅਸੀਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦੇ ਹਾਂ?",
    sendInquiry: "ਸੁਨੇਹਾ ਭੇਜੋ",
    sentAlert: "ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਸਫਲਤਾਪੂਰਵਕ ਭੇਜਿਆ ਗਿਆ!",
    pagesAndLinks: "ਪੰਨੇ ਅਤੇ ਲਿੰਕ",
    aboutHeading: "ਸਾਡੇ ਬਾਰੇ",
    allRightsReserved: "ਸਾਰੇ ਹੱਕ ਰਾਖਵੇਂ ਹਨ।",
    getStarted: "ਸ਼ੁਰੂ ਕਰੋ",
    contactToday: "ਅੱਜ ਹੀ ਸੰਪਰਕ ਕਰੋ",
    trustedLabel: "ਭਰੋਸੇਮੰਦ ਸੇਵਾ",
  },
  bn: {
    exploreNow: "এখনই দেখুন",
    ourStory: "আমাদের গল্প",
    rating: "৪.৯/৫ রেটিং",
    verifiedQuality: "মানসম্মত সেবা",
    promptService: "দ্রুত ডেলিভারি",
    whyChooseUs: "কেন আমাদের বেছে নেবেন",
    featuredOfferings: "আমাদের পণ্য ও সেবা",
    selectBtn: "নির্বাচন করুন",
    visualGallery: "গ্যালারি",
    aboutPrefix: "আমাদের সম্পর্কে",
    contactTitle: "যোগাযোগ করুন",
    yourName: "আপনার নাম",
    emailOrPhone: "ইমেইল বা ফোন",
    howCanWeHelp: "আমরা কীভাবে সাহায্য করতে পারি?",
    sendInquiry: "বার্তা পাঠান",
    sentAlert: "আপনার বার্তা সফলভাবে পাঠানো হয়েছে!",
    pagesAndLinks: "পেজ ও লিংক",
    aboutHeading: "পরিচিতি",
    allRightsReserved: "সর্বস্বত্ব সংরক্ষিত।",
    getStarted: "শুরু করুন",
    contactToday: "আজই যোগাযোগ করুন",
    trustedLabel: "বিশ্বস্ত সেবা",
  },
  ta: {
    exploreNow: "இப்போது பார்க்கவும்",
    ourStory: "எங்கள் கதை",
    rating: "4.9/5 மதிப்பீடு",
    verifiedQuality: "உறுதிப்படுத்தப்பட்ட தரம்",
    promptService: "விரைவான சேவை",
    whyChooseUs: "ஏன் எங்களை தேர்வு செய்ய வேண்டும்",
    featuredOfferings: "சிறப்பு தயாரிப்புகள்",
    selectBtn: "தேர்வு செய்க",
    visualGallery: "புகைப்பட தொகுப்பு",
    aboutPrefix: "எங்களைப் பற்றி",
    contactTitle: "தொடர்பு கொள்ள",
    yourName: "உங்கள் பெயர்",
    emailOrPhone: "மின்னஞ்சல் / தொலைபேசி",
    howCanWeHelp: "நாங்கள் எப்படி உதவ முடியும்?",
    sendInquiry: "தகவல் அனுப்பு",
    sentAlert: "உங்கள் தகவல் வெற்றிகரமாக அனுப்பப்பட்டது!",
    pagesAndLinks: "பக்கங்கள்",
    aboutHeading: "எங்களைப் பற்றி",
    allRightsReserved: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
    getStarted: "தொடங்குங்கள்",
    contactToday: "இன்றே தொடர்பு கொள்ளுங்கள்",
    trustedLabel: "நம்பகமான சேவை",
  },
  te: {
    exploreNow: "ఇప్పుడే చూడండి",
    ourStory: "మా కథ",
    rating: "4.9/5 రేటింగ్",
    verifiedQuality: "నాణ్యత హామీ",
    promptService: "వేగవంతమైన సేవ",
    whyChooseUs: "మమ్మల్ని ఎందుకు ఎంచుకోవాలి",
    featuredOfferings: "మా ప్రత్యేక సేవలు",
    selectBtn: "ఎంచుకోండి",
    visualGallery: "గ్యాలరీ",
    aboutPrefix: "మా గురించి",
    contactTitle: "సంప్రదించండి",
    yourName: "మీ పేరు",
    emailOrPhone: "ఇమెయిల్ / ఫోన్",
    howCanWeHelp: "మేము మీకు ఎలా సహాయపడగలము?",
    sendInquiry: "విచారణ పంపండి",
    sentAlert: "మీ సందేశం విజయవంతంగా పంపబడింది!",
    pagesAndLinks: "పేజీలు & లింక్‌లు",
    aboutHeading: "మా గురించి",
    allRightsReserved: "అన్ని హక్కులు ప్రత్యేకించబడినవి.",
    getStarted: "ప్రారంభించండి",
    contactToday: "ఈరోజే సంప్రదించండి",
    trustedLabel: "విశ్వసనీయ సేవ",
  },
  kn: {
    exploreNow: "ಈಗ ನೋಡಿ",
    ourStory: "ನಮ್ಮ ಕಥೆ",
    rating: "4.9/5 ರೇಟಿಂಗ್",
    verifiedQuality: "ಗುಣಮಟ್ಟದ ಭರವಸೆ",
    promptService: "ತ್ವರಿತ ಸೇವೆ",
    whyChooseUs: "ನಮ್ಮನ್ನು ಏಕೆ ಆರಿಸಬೇಕು",
    featuredOfferings: "ನಮ್ಮ ಪ್ರಮುಖ ಸೇವೆಗಳು",
    selectBtn: "ಆಯ್ಕೆಮಾಡಿ",
    visualGallery: "ಗ್ಯಾಲರಿ",
    aboutPrefix: "ನಮ್ಮ ಬಗ್ಗೆ",
    contactTitle: "ಸಂಪರ್ಕಿಸಿ",
    yourName: "ನಿಮ್ಮ ಹೆಸರು",
    emailOrPhone: "ಇಮೇಲ್ / ಫೋನ್",
    howCanWeHelp: "ನಾವು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    sendInquiry: "ಸಂದೇಶ ಕಳುಹಿಸಿ",
    sentAlert: "ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ!",
    pagesAndLinks: "ಪುಟಗಳು",
    aboutHeading: "ನಮ್ಮ ಬಗ್ಗೆ",
    allRightsReserved: "ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.",
    getStarted: "ಪ್ರಾರಂಭಿಸಿ",
    contactToday: "ಇಂದೇ ಸಂಪರ್ಕಿಸಿ",
    trustedLabel: "ವಿಶ್ವಾಸಾರ್ಹ ಸೇವೆ",
  },
  ml: {
    exploreNow: "ഇപ്പോൾ കാണുക",
    ourStory: "ഞങ്ങളുടെ കഥ",
    rating: "4.9/5 റേറ്റിംഗ്",
    verifiedQuality: "മികച്ച ഗുണനിലവാരം",
    promptService: "വേഗത്തിലുള്ള സേവനം",
    whyChooseUs: "എന്തുകൊണ്ട് ഞങ്ങൾ",
    featuredOfferings: "പ്രധാന സേവനങ്ങൾ",
    selectBtn: "തിരഞ്ഞെടുക്കുക",
    visualGallery: "ഗാലറി",
    aboutPrefix: "ഞങ്ങളെക്കുറിച്ച്",
    contactTitle: "ബന്ധപ്പെടുക",
    yourName: "നിങ്ങളുടെ പേര്",
    emailOrPhone: "ഇമെയിൽ / ഫോൺ",
    howCanWeHelp: "ഞങ്ങൾക്ക് എങ്ങനെ സഹായിക്കാനാകും?",
    sendInquiry: "സന്ദേശം അയക്കുക",
    sentAlert: "നിങ്ങളുടെ സന്ദേശം വിജയകരമായി അയച്ചു!",
    pagesAndLinks: "പേജുകൾ",
    aboutHeading: "ഞങ്ങളെക്കുറിച്ച്",
    allRightsReserved: "എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.",
    getStarted: "ആരംഭിക്കുക",
    contactToday: "ഇന്ന് തന്നെ ബന്ധപ്പെടുക",
    trustedLabel: "വിശ്വസ്ത സേവനം",
  },
  en: {
    exploreNow: "Explore Now",
    ourStory: "Our Story",
    rating: "4.9/5 Rating",
    verifiedQuality: "Verified Quality",
    promptService: "Prompt Service",
    whyChooseUs: "Why Choose Us",
    featuredOfferings: "Featured Offerings",
    selectBtn: "Select",
    visualGallery: "Visual Gallery",
    aboutPrefix: "About",
    contactTitle: "Contact & Inquiries",
    yourName: "Your Name",
    emailOrPhone: "Email / Phone",
    howCanWeHelp: "How can we help?",
    sendInquiry: "Send Inquiry",
    sentAlert: "Message sent successfully!",
    pagesAndLinks: "Pages & Links",
    aboutHeading: "About",
    allRightsReserved: "All rights reserved.",
    getStarted: "Get Started",
    contactToday: "Contact Us Today",
    trustedLabel: "Trusted Excellence",
  },
};

export function detectSiteLanguageFromContent(data: Record<string, any>): string {
  const explicit = (data?.language || "").toString().toLowerCase().trim();
  if (explicit && explicit !== "english" && explicit !== "en") {
    if (explicit === "hindi") return "hi";
    if (explicit === "marathi") return "mr";
    if (explicit === "gujarati") return "gu";
    if (explicit === "punjabi") return "pa";
    if (explicit === "bengali" || explicit === "bangla") return "bn";
    if (explicit === "tamil") return "ta";
    if (explicit === "telugu") return "te";
    if (explicit === "kannada") return "kn";
    if (explicit === "malayalam") return "ml";
    return explicit;
  }
  const sample = JSON.stringify(data?.pages?.[0] || data || "").slice(0, 1500);
  if (/[\u0A80-\u0AFF]/.test(sample)) return "gu";
  if (/[\u0A00-\u0A7F]/.test(sample)) return "pa";
  if (/[\u0980-\u09FF]/.test(sample)) return "bn";
  if (/[\u0B80-\u0BFF]/.test(sample)) return "ta";
  if (/[\u0C00-\u0C7F]/.test(sample)) return "te";
  if (/[\u0C80-\u0CFF]/.test(sample)) return "kn";
  if (/[\u0D00-\u0D7F]/.test(sample)) return "ml";
  if (/[\u0900-\u097F]/.test(sample)) {
    return /(माझं|आमचं|आम्ही|बनवा|उत्पादने|संपर्क साधा)/.test(sample) ? "mr" : "hi";
  }
  if (/\b(humara|hamare|aapki|chunein|sampark|dekhein|badiya|dukaan)\b/i.test(sample)) {
    return "hinglish";
  }
  return "en";
}

export function getSiteUiLabels(lang: string): SiteUiLabels {
  return UI_LABEL_PACKS[lang] || UI_LABEL_PACKS.en;
}

export function renderDistinctHeroHtml(params: {
  variant: LayoutVariantId;
  tokens: DesignSurfaceTokens;
  sectionId: string;
  bCategory: string;
  bName: string;
  sTitle: string;
  sSubtitle: string;
  sDesc: string;
  ctaLabel: string;
  secondaryCta: string;
  heroImg: string;
  labels: SiteUiLabels;
  aboutPageId: string;
  contactPageId: string;
}): string {
  const {
    variant,
    tokens,
    sectionId,
    bCategory,
    bName,
    sTitle,
    sSubtitle,
    sDesc,
    ctaLabel,
    secondaryCta,
    heroImg,
    labels,
    aboutPageId,
    contactPageId,
  } = params;

  const summary = sSubtitle || sDesc;

  if (variant === "dark_tech") {
    return `
      <section id="${sectionId}" class="relative py-14 sm:py-20 md:py-24 overflow-hidden border-b border-white/10" style="background: radial-gradient(circle at 20% 20%, rgba(56,189,248,0.14), transparent 45%), radial-gradient(circle at 80% 30%, rgba(168,85,247,0.14), transparent 45%), #070b14;">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div class="max-w-3xl mx-auto text-center">
            <span class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${tokens.badgeClass} mb-5">${bCategory}</span>
            <h1 class="text-3xl sm:text-5xl md:text-6xl font-black text-white leading-[1.1] tracking-tight">${sTitle || bName}</h1>
            ${summary ? `<p class="mt-5 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">${summary}</p>` : ""}
            <div class="mt-8 flex flex-wrap justify-center gap-4">
              <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/30 hover:opacity-95 transition text-sm cursor-pointer">${ctaLabel}</button>
              ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3.5 rounded-xl font-semibold border border-white/20 text-white bg-white/5 hover:bg-white/10 transition text-sm cursor-pointer">${secondaryCta}</button>` : ""}
            </div>
          </div>
          <div class="mt-12 relative max-w-5xl mx-auto rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-primary/15 aspect-[16/8] bg-slate-900">
            <img src="${heroImg}" alt="${sTitle || bName}" class="w-full h-full object-cover" loading="eager" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#070b14]/60 via-transparent to-transparent"></div>
          </div>
        </div>
      </section>
    `;
  }

  if (variant === "editorial_luxury") {
    return `
      <section id="${sectionId}" class="relative min-h-[480px] sm:min-h-[560px] flex items-center overflow-hidden border-b border-stone-200">
        <img src="${heroImg}" alt="${sTitle || bName}" class="absolute inset-0 w-full h-full object-cover" loading="eager" />
        <div class="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-900/65 to-stone-900/30"></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 w-full">
          <div class="max-w-2xl">
            <div class="inline-block border-b border-amber-300/70 pb-1 text-xs font-semibold tracking-[0.2em] uppercase text-amber-200 mb-4">${bCategory}</div>
            <h1 class="text-3xl sm:text-5xl md:text-6xl font-bold text-white leading-tight font-serif tracking-tight">${sTitle || bName}</h1>
            ${summary ? `<p class="mt-5 text-sm sm:text-lg text-stone-200 leading-relaxed max-w-xl">${summary}</p>` : ""}
            <div class="mt-8 flex flex-wrap gap-4">
              <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3.5 rounded-sm font-semibold bg-primary text-white shadow-xl hover:opacity-95 transition text-xs sm:text-sm tracking-wide uppercase cursor-pointer">${ctaLabel}</button>
              ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3.5 rounded-sm font-semibold border border-white/40 text-white hover:bg-white/10 transition text-xs sm:text-sm tracking-wide uppercase cursor-pointer">${secondaryCta}</button>` : ""}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (variant === "organic_earth") {
    return `
      <section id="${sectionId}" class="py-12 sm:py-18 md:py-22 bg-[#f4f7f2] border-b border-emerald-900/10 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div class="lg:col-span-6 relative order-2 lg:order-1">
              <div class="rounded-[2rem] overflow-hidden shadow-xl border-4 border-white aspect-[4/3] bg-emerald-100">
                <img src="${heroImg}" alt="${sTitle || bName}" class="w-full h-full object-cover" loading="eager" />
              </div>
              <div class="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur px-4 py-2.5 rounded-full shadow-lg border border-emerald-900/10 absolute -bottom-4 right-6 text-xs font-semibold text-emerald-950">
                <span class="text-amber-500">★</span> ${labels.rating} · ${labels.verifiedQuality}
              </div>
            </div>
            <div class="lg:col-span-6 text-center lg:text-left order-1 lg:order-2">
              <span class="inline-block px-4 py-1.5 rounded-full bg-emerald-900/10 text-primary text-xs font-bold tracking-wider uppercase mb-4">${bCategory}</span>
              <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-emerald-950 leading-tight">${sTitle || bName}</h1>
              ${summary ? `<p class="mt-4 text-sm sm:text-base text-emerald-900/75 leading-relaxed max-w-xl mx-auto lg:mx-0">${summary}</p>` : ""}
              <div class="mt-7 flex flex-wrap justify-center lg:justify-start gap-3.5">
                <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3.5 rounded-full font-semibold bg-primary text-white shadow-lg shadow-primary/25 hover:opacity-95 transition text-xs sm:text-sm cursor-pointer">${ctaLabel}</button>
                ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3.5 rounded-full font-semibold border border-emerald-900/20 bg-white text-emerald-950 hover:bg-emerald-50 transition text-xs sm:text-sm cursor-pointer">${secondaryCta}</button>` : ""}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (variant === "vibrant_bistro") {
    return `
      <section id="${sectionId}" class="relative py-12 sm:py-16 md:py-20 bg-gradient-to-br from-[#fff5eb] via-[#fffaf5] to-orange-50/70 border-b border-orange-900/10 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div class="md:col-span-7 text-center md:text-left">
              <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold mb-4">${bCategory}</span>
              <h1 class="text-3xl sm:text-5xl font-black text-stone-900 leading-[1.12] tracking-tight">${sTitle || bName}</h1>
              ${summary ? `<p class="mt-4 text-sm sm:text-lg text-stone-600 leading-relaxed max-w-xl mx-auto md:mx-0">${summary}</p>` : ""}
              <div class="mt-7 flex flex-wrap justify-center md:justify-start gap-3">
                <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/25 hover:opacity-95 transition text-xs sm:text-sm cursor-pointer">${ctaLabel}</button>
                ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3.5 rounded-xl font-semibold border border-orange-200 bg-white text-stone-800 hover:bg-orange-50 transition text-xs sm:text-sm cursor-pointer">${secondaryCta}</button>` : ""}
              </div>
              <div class="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-stone-600 font-medium">
                <span>★ ${labels.rating}</span>
                <span>•</span>
                <span>✓ ${labels.verifiedQuality}</span>
              </div>
            </div>
            <div class="md:col-span-5 relative">
              <div class="rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] max-h-[430px] bg-orange-100">
                <img src="${heroImg}" alt="${sTitle || bName}" class="w-full h-full object-cover" loading="eager" />
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (variant === "bold_commerce") {
    return `
      <section id="${sectionId}" class="relative py-12 sm:py-16 md:py-20 bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div class="text-center md:text-left">
              <span class="inline-block px-3 py-1 rounded-md bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-4 border border-white/20">${bCategory}</span>
              <h1 class="text-3xl sm:text-5xl font-black text-white leading-tight">${sTitle || bName}</h1>
              ${summary ? `<p class="mt-4 text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mx-auto md:mx-0">${summary}</p>` : ""}
              <div class="mt-7 flex flex-wrap justify-center md:justify-start gap-3">
                <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3.5 rounded-lg font-bold bg-white text-slate-900 hover:bg-slate-100 shadow-xl transition text-xs sm:text-sm cursor-pointer">${ctaLabel}</button>
                ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3.5 rounded-lg font-semibold border border-white/35 text-white hover:bg-white/10 transition text-xs sm:text-sm cursor-pointer">${secondaryCta}</button>` : ""}
              </div>
            </div>
            <div class="rounded-2xl overflow-hidden shadow-2xl border border-white/20 aspect-[4/3] bg-black/20">
              <img src="${heroImg}" alt="${sTitle || bName}" class="w-full h-full object-cover" loading="eager" />
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // Default: minimal_studio (Centered clean Swiss showcase)
  return `
    <section id="${sectionId}" class="py-12 sm:py-16 md:py-22 bg-white border-b border-slate-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-3xl mx-auto text-center">
          <span class="inline-block px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-wider uppercase mb-4">${bCategory}</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">${sTitle || bName}</h1>
          ${summary ? `<p class="mt-4 text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">${summary}</p>` : ""}
          <div class="mt-7 flex flex-wrap justify-center gap-3.5">
            <button type="button" onclick="switchWebsitePage('${contactPageId}')" class="px-7 py-3 rounded-xl font-semibold bg-primary text-white shadow-lg shadow-primary/20 hover:opacity-95 transition text-xs sm:text-sm cursor-pointer">${ctaLabel}</button>
            ${secondaryCta ? `<button type="button" onclick="switchWebsitePage('${aboutPageId}')" class="px-6 py-3 rounded-xl font-semibold border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 transition text-xs sm:text-sm cursor-pointer">${secondaryCta}</button>` : ""}
          </div>
          <div class="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 font-medium">
            <span>★ ${labels.rating}</span>
            <span>•</span>
            <span>✓ ${labels.verifiedQuality}</span>
            <span>•</span>
            <span>⚡ ${labels.promptService}</span>
          </div>
        </div>
        <div class="mt-10 max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-200/80 shadow-lg aspect-[16/8] bg-slate-100">
          <img src="${heroImg}" alt="${sTitle || bName}" class="w-full h-full object-cover" loading="eager" />
        </div>
      </div>
    </section>
  `;
}
