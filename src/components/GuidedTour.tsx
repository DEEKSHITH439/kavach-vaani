import React, { useState, useEffect } from 'react';
import { 
  Languages, 
  Mic, 
  RotateCcw, 
  Radio, 
  FileCheck, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  CheckCircle2 
} from 'lucide-react';
import { LocaleTranslations } from '../locales';

interface GuidedTourProps {
  isOpen: boolean;
  onClose: () => void;
  t: LocaleTranslations;
  languageCode: string;
}

interface TourStep {
  targetId: string;
  titleNative: Record<string, string>;
  descNative: Record<string, string>;
  tipNative: Record<string, string>;
  icon: React.ReactNode;
  badge: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    targetId: 'tour-language-selector',
    badge: 'Step 1 of 5',
    icon: <Languages className="w-5 h-5 text-emerald-600" />,
    titleNative: {
      en: 'Choose Your Native Language',
      kn: 'ನಿಮ್ಮ ಮಾತೃಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      hi: 'अपनी मातृभाषा चुनें',
      te: 'మీ స్థానిక భాషను ఎంచుకోండి',
      ta: 'உங்கள் தாய்மொழியைத் தேர்ந்தெடுக்கவும்',
      bn: 'আপনার মাতৃভাষা নির্বাচন করুন'
    },
    descNative: {
      en: 'Click on English, ಕನ್ನಡ, हिन्दी, తెలుగు, தமிழ், or বাংলা. The assistant and all legal rights will instantly adapt to your voice dialect.',
      kn: 'ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ, ಹಿಂದಿ, ತೆಲುಗು, ತಮಿಳು ಅಥವಾ ಬೆಂಗಾಲಿ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಸಹಾಯಕರು ನಿಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡುತ್ತಾರೆ.',
      hi: 'अंग्रेजी, कन्नड़, हिंदी, तेलुगु, तमिल या बंगाली चुनें। पूरा पोर्टल आपकी भाषा में तुरंत अनुकूलित हो जाएगा।',
      te: 'ఇంగ్లీష్, కన్నడ, హిందీ, తెలుగు, తమిళం లేదా బెంగాలీని ఎంచుకోండి. సహాయకుడు వెంటనే మీ భాషలో స్పందిస్తాడు.',
      ta: 'ஆங்கிலம், கன்னடம், இந்தி, தெலுங்கு, தமிழ் அல்லது பெங்காலி மொழியைத் தேர்ந்தெடுக்கவும்.',
      bn: 'ইংরেজি, কন্নড়, হিন্দি, তেলুগু, তামিল বা বাংলা বেছে নিন।'
    },
    tipNative: {
      en: '💡 Tip: You can switch language at any time during your session.',
      kn: '💡 ಸಲಹೆ: ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಭಾಷೆಯನ್ನು ಬದಲಾಯಿಸಬಹುದು.',
      hi: '💡 सुझाव: आप सत्र के दौरान कभी भी भाषा बदल सकते हैं।',
      te: '💡 చిట్కా: సెషన్ సమయంలో ఎప్పుడైనా భాషను మార్చుకోవచ్చు.',
      ta: '💡 குறிப்பு: நீங்கள் எந்த நேரத்திலும் மொழியை மாற்றலாம்.',
      bn: '💡 পরামর্শ: আপনি যেকোনো সময় ভাষা পরিবর্তন করতে পারেন।'
    }
  },
  {
    targetId: 'tour-voice-visualizer',
    badge: 'Step 2 of 5',
    icon: <Mic className="w-5 h-5 text-red-600" />,
    titleNative: {
      en: 'Tap Red Mic & Speak Naturally',
      kn: 'ಕೆಂಪು ಮೈಕ್ ಒತ್ತಿ ಮತ್ತು ಮಾತನಾಡಿ',
      hi: 'लाल माइक दबाएं और स्वाभाविक रूप से बोलें',
      te: 'రెడ్ మైక్ నొక్కి సహజంగా మాట్లాడండి',
      ta: 'சிவப்பு மைக்கை அழுத்தி பேசவும்',
      bn: 'লাল মাইক স্পর্শ করে স্বাভাবিকভাবে বলুন'
    },
    descNative: {
      en: 'Tap the large center button to speak what work you do (e.g., Tea stall, Vegetable vendor) and what loan or help you need. No typing required!',
      kn: 'ಮಧ್ಯದಲ್ಲಿರುವ ಕೆಂಪು ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ವ್ಯಾಪಾರ (ಚಹಾ ಅಂಗಡಿ, ತರಕಾರಿ ವ್ಯಾಪಾರ) ಮತ್ತು ಸಾಲದ ಬಗ್ಗೆ ಮಾತನಾಡಿ.',
      hi: 'माइक दबाएं और बताएं कि आप क्या काम करते हैं (जैसे चाय की दुकान, रेहड़ी-पटरी) और आपको कितने ऋण की आवश्यकता है।',
      te: 'టీ స్టాల్, కూరగాయల వ్యాపారం వంటి మీరు చేసే పని మరియు మీకు కావలసిన లోన్ గురించి మాట్లాడండి.',
      ta: 'நீங்கள் செய்யும் தொழில் மற்றும் தேவைப்படும் கடன் பற்றி நேரடியாக தமிழில் பேசுங்கள்.',
      bn: 'আপনি কী কাজ করেন এবং কত টাকা ঋণ চান তা সরাসরি বাংলায় বলুন।'
    },
    tipNative: {
      en: '💡 Don\'t want to speak? Click any of the Quick Preset chips right below the mic!',
      kn: '💡 ಮಾತನಾಡಲು ಬಯಸುವುದಿಲ್ಲವೇ? ಮೈಕ್ ಕೆಳಗಿರುವ ತ್ವರಿತ ಸನ್ನಿವೇಶ ಬಟನ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ!',
      hi: '💡 बोलना नहीं चाहते? माइक के नीचे दिए गए त्वरित विकल्पों पर क्लिक करें!',
      te: '💡 మాట్లాడటం ఇష్టం లేదా? మైక్ కింద ఉన్న త్వరిత బటన్లను క్లిక్ చేయండి!',
      ta: '💡 பேச விருப்பமில்லையா? கீழே உள்ள முன்மாதிரி அட்டைகளை கிளிக் செய்யவும்!',
      bn: '💡 কথা বলতে চান না? মাইকের নিচের বিকল্পে ক্লিক করুন!'
    }
  },
  {
    targetId: 'tour-header-controls',
    badge: 'Step 3 of 5',
    icon: <RotateCcw className="w-5 h-5 text-slate-700" />,
    titleNative: {
      en: 'Reset & Start Fresh Anytime',
      kn: 'ಯಾವಾಗ ಬೇಕಾದರೂ ಹೊಸದಾಗಿ ಪ್ರಾರಂಭಿಸಿ',
      hi: 'कभी भी नए सिरे से रीसेट करें',
      te: 'ఎప్పుడైనా కొత్తగా రీసెట్ చేయండి',
      ta: 'எந்த நேரத்திலும் மீட்டமைக்கவும்',
      bn: 'যেকোনো সময় নতুন করে শুরু করুন'
    },
    descNative: {
      en: 'Click the Refresh icon at the top-right header whenever you want to test another vendor scenario, change the workflow, or restart cleanly.',
      kn: 'ಬೇರೆ ಸನ್ನಿವೇಶವನ್ನು ಪರೀಕ್ಷಿಸಲು ಅಥವಾ ಮರುಪ್ರಾರಂಭಿಸಲು ಮೇಲ್ಭಾಗದ ರಿಫ್ರೆಶ್ (ಪುನರಾರಂಭ) ಬಟನ್ ಒತ್ತಿರಿ.',
      hi: 'किसी अन्य परिदृश्य का परीक्षण करने या नए सिरे से शुरू करने के लिए शीर्ष-दाएं कोने में रिफ्रेश बटन दबाएं।',
      te: 'మరొక సినారియోను పరీక్షించడానికి లేదా మొదటికి రావడానికి పైనున్న రీఫ్రెష్ బటన్ ఉపయోగించండి.',
      ta: 'புதிய விண்ணப்பத்தை தொடங்க அல்லது மீண்டும் இயக்க மேலே உள்ள ரெஃப்ரெஷ் பொத்தானை அழுத்தவும்.',
      bn: 'নতুন দৃশ্যপট পরীক্ষা করতে বা নতুন করে শুরু করতে উপরে রিফ্রেশ বাটনে ক্লিক করুন।'
    },
    tipNative: {
      en: '🔒 Zero-Persistence: Reset instantly purges all volatile data from memory.',
      kn: '🔒 ಸಂಪೂರ್ಣ ಗೌಪ್ಯತೆ: ರೀಸೆಟ್ ಒತ್ತಿದಾಗ ಎಲ್ಲಾ ತಾತ್ಕಾಲಿಕ ವಿವರಗಳು ಅಳಿಸಲ್ಪಡುತ್ತವೆ.',
      hi: '🔒 शून्य डेटा संचय: रीसेट करने पर सभी इनपुट तुरंत सुरक्षित रूप से मिट जाते हैं।',
      te: '🔒 పూర్తి గోప్యత: రీసెట్ చేయగానే మొత్తం డేటా పూర్తిగా తొలగించబడుతుంది.',
      ta: '🔒 முழு தனியுரிமை: ரீசெட் செய்தால் அனைத்து தற்காலிக தகவல்களும் நீக்கப்படும்.',
      bn: '🔒 সম্পূর্ণ গোপনীয়তা: রিসেট করলে সমস্ত তথ্য মুছে যায়।'
    }
  },
  {
    targetId: 'tour-track-status',
    badge: 'Step 4 of 5',
    icon: <Radio className="w-5 h-5 text-[#046A38]" />,
    titleNative: {
      en: 'Track Status & Municipal Portals',
      kn: 'ಸ್ಥಿತಿ ಮತ್ತು ಪುರಸಭೆ ಪರಿಶೀಲನೆ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      hi: 'आवेदन स्थिति और नगर निगम पोर्टल ट्रैक करें',
      te: 'అప్లికేషన్ స్థితి మరియు మున్సిపల్ ధృవీకరణను ట్రాక్ చేయండి',
      ta: 'விண்ணப்ப நிலை மற்றும் நகராட்சி சரிபார்ப்பை கண்காணிக்கவும்',
      bn: 'আবেদনের স্থিতি এবং পৌরসভা যাচাইকরণ ট্র্যাক করুন'
    },
    descNative: {
      en: 'Click "Track Status" in the top bar to inspect Town Vending Committee (TVC) verification stages, bank disbursals, and direct links to PM SVANidhi & PM-JAY.',
      kn: 'ಮೇಲಿರುವ "ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ" ಬಟನ್ ಒತ್ತಿ ಟೌನ್ ವೆಂಡಿಂಗ್ ಕಮಿಟಿ (TVC) ಪರಿಶೀಲನೆ ಹಾಗೂ ಬ್ಯಾಂಕ್ ಸಾಲ ಮಂಜೂರಾತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      hi: 'टाउन वेंडिंग कमेटी (TVC) जांच, बैंक आवंटन और आधिकारिक पोर्टल लिंक देखने के लिए "स्थिति जांचें" बटन पर क्लिक करें।',
      te: 'టౌన్ వెండింగ్ కమిటీ పరిశీలన మరియు బ్యాంక్ లోన్ దశలను చూడటానికి "స్థితిని ట్రాక్ చేయండి" క్లిక్ చేయండి.',
      ta: 'நகர விற்பனைக் குழு சரிபார்ப்பு மற்றும் வங்கி நிலையை பார்க்க "நிலையை சரிபார்க்க" கிளிக் செய்யவும்.',
      bn: 'পৌরসভা যাচাইকরণ ও ব্যাংক বিতরণের ধাপ দেখতে "স্থিতি যাচাই করুন" ক্লিক করুন।'
    },
    tipNative: {
      en: '📄 You can also download a test simulation receipt with official seals.',
      kn: '📄 ನೀವು ಅಧಿಕೃತ ಮುದ್ರೆಯೊಂದಿಗೆ ಪ್ರಾಯೋಗಿಕ ರಸೀದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.',
      hi: '📄 आप आधिकारिक विवरणों के साथ परीक्षण आवेदन रसीद भी डाउनलोड कर सकते हैं।',
      te: '📄 మీరు అధికారిక వివరాలతో కూడిన డెమో రసీదును డౌన్‌లోడ్ చేసుకోవచ్చు.',
      ta: '📄 அதிகாரப்பூர்வ மாதிரி ரசீதையும் நீங்கள் பதிவிறக்கம் செய்யலாம்.',
      bn: '📄 আপনি অফিসিয়াল নমুনা রসিদও ডাউনলোড করতে পারবেন।'
    }
  },
  {
    targetId: 'tour-rights-card',
    badge: 'Step 5 of 5',
    icon: <FileCheck className="w-5 h-5 text-emerald-700" />,
    titleNative: {
      en: 'Statutory Legal Rights & Regional PDF',
      kn: 'ಕಾನೂನುಬದ್ಧ ಹಕ್ಕುಗಳು ಮತ್ತು ಮುದ್ರಿಸಬಹುದಾದ PDF',
      hi: 'सड़क विक्रेता अधिनियम 2014 अधिकार व क्षेत्रीय PDF',
      te: 'చట్టపరమైన హక్కులు మరియు ముద్రించదగిన ప్రాంతీయ PDF',
      ta: 'சட்டரீதியான பாதுகாப்பு & பிராந்திய மொழி PDF',
      bn: 'আইনগত অধিকার ও আঞ্চলিক ভাষার PDF'
    },
    descNative: {
      en: 'After voice confirmation, Kavach Vaani generates an Audio Rights Card citing Section 18(3) (30-day statutory eviction notice protection) and a high-DPI regional PDF.',
      kn: 'ಧ್ವನಿ ದೃಢೀಕರಣದ ನಂತರ, ಬೀದಿ ವ್ಯಾಪಾರಿ ಕಾಯ್ದೆ 2014 ರ ಸೆಕ್ಷನ್ 18(3) ರ ಅಡಿಯಲ್ಲಿ 30 ದಿನಗಳ ಮುನ್ಸೂಚನೆ ಹಕ್ಕುಗಳ ಕಾರ್ಡ್ ಮತ್ತು PDF ನೀಡಲಾಗುತ್ತದೆ.',
      hi: 'पुष्टि के बाद, स्ट्रीट वेंडर्स एक्ट 2014 की धारा 18(3) के तहत 30-दिवसीय वैधानिक नोटिस सुरक्षा कार्ड और क्षेत्रीय पीडीएफ प्राप्त करें।',
      te: 'వీధి వ్యాపారుల చట్టం 2014 సెక్షన్ 18(3) ప్రకారం 30 రోజుల నోటీసు రక్షణ కార్డ్ మరియు హై-క్వాలిటీ PDF పొందండి.',
      ta: 'தெருவோர வியாபாரிகள் சட்டம் 2014 பிரிவு 18(3)ன் கீழ் 30 நாள் சட்டப்பூர்வ அறிவிப்பு பாதுகாப்பு அட்டை மற்றும் PDF ஐப் பெறுங்கள்.',
      bn: 'স্ট্রিট ভেন্ডর আইন ২০১৪-এর ধারা ১৮(৩) অনুযায়ী ৩০ দিনের আইনি নোটিশ সুরক্ষা কার্ড ও আঞ্চলিক PDF পান।'
    },
    tipNative: {
      en: '🌟 Complete with offline regional audio and watermarked rights protection.',
      kn: '🌟 ಆಫ್‌ಲೈನ್ ಪ್ರಾದೇಶಿಕ ಧ್ವನಿ ಮತ್ತು ಮುದ್ರಣ-ಸಿದ್ಧ ಕಾರ್ಡ್‌ನೊಂದಿಗೆ ಸಂಪೂರ್ಣವಾಗಿದೆ.',
      hi: '🌟 ऑफ़लाइन क्षेत्रीय ऑडियो और वॉटरमार्क वाले कानूनी सुरक्षा दस्तावेज़ के साथ।',
      te: '🌟 ఆఫ్‌లైన్ ప్రాంతీయ ఆడియో మరియు వాటర్‌మార్క్ రక్షణ పత్రంతో సిద్ధం.',
      ta: '🌟 ஆஃப்லைன் பிராந்திய குரல் மற்றும் சட்டப்பூர்வ பாதுகாப்பு ஆவணத்துடன்.',
      bn: '🌟 অফলাইন আঞ্চলিক অডিও ও প্রিন্টযোগ্য আইনি সুরক্ষা কার্ডসহ সম্পূর্ণ।'
    }
  }
];

export const GuidedTour: React.FC<GuidedTourProps> = ({
  isOpen,
  onClose,
  languageCode
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStepIndex];
  const lang = languageCode || 'en';

  const title = step.titleNative[lang] || step.titleNative['en'];
  const desc = step.descNative[lang] || step.descNative['en'];
  const tip = step.tipNative[lang] || step.tipNative['en'];

  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  // Localized button labels
  const skipText = lang === 'kn' ? 'ಸ್ಕಿಪ್ ಮಾಡಿ (Skip)' : lang === 'hi' ? 'छोड़ें (Skip)' : lang === 'te' ? 'స్కిప్ చేయండి (Skip)' : lang === 'ta' ? 'தவிர்க்க (Skip)' : lang === 'bn' ? 'স্কিপ করুন (Skip)' : 'Skip Tour';
  const nextText = lang === 'kn' ? 'ಮುಂದೆ' : lang === 'hi' ? 'आगे बढ़ें' : lang === 'te' ? 'తర్వాత' : lang === 'ta' ? 'அடுத்து' : lang === 'bn' ? 'পরবর্তী' : 'Next';
  const prevText = lang === 'kn' ? 'ಹಿಂದೆ' : lang === 'hi' ? 'पीछे' : lang === 'te' ? 'వెనుకకు' : lang === 'ta' ? 'முந்தைய' : lang === 'bn' ? 'পূর্ববর্তী' : 'Previous';
  const finishText = lang === 'kn' ? 'ಪ್ರಾರಂಭಿಸಿ! (Got It)' : lang === 'hi' ? 'समझ गया, शुरू करें!' : lang === 'te' ? 'అర్థమైంది, ప్రారంభిద్దాం!' : lang === 'ta' ? 'புரிந்தது, தொடங்கலாம்!' : lang === 'bn' ? 'বুঝেছি, শুরু করুন!' : 'Got it, let\'s start!';

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Website Tour"
    >
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative overflow-hidden">
        {/* Top Decorative accent banner */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-amber-400 to-[#046A38]" />

        {/* Header Bar */}
        <div className="flex items-center justify-between pt-1 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-emerald-50 text-[#046A38] border border-emerald-200">
              {step.icon}
            </span>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#046A38] bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300">
                {step.badge}
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                {title}
              </h3>
            </div>
          </div>

          {/* Close / Skip 'X' */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
            aria-label="Close tour"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Body */}
        <div className="space-y-3.5 my-4">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {desc}
          </p>

          {/* Interactive contextual tip */}
          <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-200/80 text-xs text-amber-900 leading-relaxed font-semibold">
            {tip}
          </div>
        </div>

        {/* Step Progress Dots */}
        <div className="flex items-center justify-center gap-2 my-5">
          {TOUR_STEPS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStepIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentStepIndex
                  ? 'w-8 bg-[#046A38]'
                  : idx < currentStepIndex
                  ? 'w-2 bg-emerald-300'
                  : 'w-2 bg-slate-200'
              }`}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          {/* Skip Button */}
          <button
            onClick={onClose}
            className="px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
          >
            {skipText}
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                onClick={handlePrev}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{prevText}</span>
              </button>
            )}

            <button
              onClick={handleNext}
              className="px-5 py-2.5 rounded-xl bg-[#046A38] hover:bg-[#03542c] text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span>{isLast ? finishText : nextText}</span>
              {!isLast && <ArrowRight className="w-3.5 h-3.5" />}
              {isLast && <CheckCircle2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
