import React, { useState } from 'react';
import { 
  Bot, 
  HelpCircle, 
  PhoneCall, 
  ShieldCheck, 
  FileText, 
  Landmark, 
  X, 
  ArrowRight, 
  RotateCcw, 
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { LocaleTranslations } from '../locales';

interface AIHelpdeskModalProps {
  isOpen: boolean;
  onClose: () => void;
  languageCode: string;
  t: LocaleTranslations;
  onSelectAction: (actionType: 'loan_help' | 'eviction_help' | 'offline_audio' | 'reset_all') => void;
}

interface HelpdeskOption {
  id: 'loan_help' | 'eviction_help' | 'offline_audio' | 'reset_all';
  icon: React.ReactNode;
  titleNative: Record<string, string>;
  descNative: Record<string, string>;
  badgeNative: Record<string, string>;
}

const HELPDESK_OPTIONS: HelpdeskOption[] = [
  {
    id: 'loan_help',
    icon: <Landmark className="w-5 h-5 text-emerald-600" />,
    badgeNative: {
      en: 'Loan Eligibility',
      kn: 'ಸಾಲದ ಅರ್ಹತೆ',
      hi: 'ऋण पात्रता',
      te: 'రుణ అర్హత',
      ta: 'கடன் தகுதி',
      bn: 'ঋণের যোগ্যতা'
    },
    titleNative: {
      en: 'How to get ₹15,000 / ₹25,000 / ₹50,000 PM SVANidhi Loan?',
      kn: '₹15,000 / ₹25,000 / ₹50,000 ಪಿಎಂ ಸ್ವನಿಧಿ ಸಾಲ ಪಡೆಯುವುದು ಹೇಗೆ?',
      hi: '₹15,000 / ₹25,000 / ₹50,000 पीएम स्वनिधि ऋण कैसे प्राप्त करें?',
      te: '₹15,000 / ₹25,000 / ₹50,000 పీఎం స్వనిధి రుణం ఎలా పొందాలి?',
      ta: '₹15,000 / ₹25,000 / ₹50,000 பிஎம் ஸ்வநிதி கடன் பெறுவது எப்படி?',
      bn: 'কীভাবে ₹১৫,০০০ / ₹২৫,০০০ / ₹৫০,০০০ পিএম স্বনিধি ঋণ পাবেন?'
    },
    descNative: {
      en: 'Learn how to apply in 3 progressive tranches with 7% interest subsidy and zero collateral.',
      kn: 'ಶೂನ್ಯ ಭದ್ರತೆ ಮತ್ತು 7% ಬಡ್ಡಿ ಸಹಾಯಧನದೊಂದಿಗೆ 3 ಹಂತಗಳಲ್ಲಿ ಸಾಲ ಪಡೆಯಲು ಸಹಾಯ.',
      hi: 'शून्य संपार्श्विक और 7% ब्याज सब्सिडी के साथ 3 किस्तों में ऋण पाने में सहायता।',
      te: 'పూచీకత్తు లేకుండా మరియు 7% వడ్డీ సబ్సిడీతో 3 విడతల్లో రుణం పొందే విధానం.',
      ta: 'பிணையம் ஏதுமின்றி மற்றும் 7% வட்டி மானியத்துடன் 3 தவணைகளில் கடன் பெறுங்கள்.',
      bn: 'কোনো গ্যারান্টি ছাড়া এবং ৭% সুদ ভর্তুকিসহ ৩টি ধাপে ঋণ পান।'
    }
  },
  {
    id: 'eviction_help',
    icon: <ShieldCheck className="w-5 h-5 text-amber-600" />,
    badgeNative: {
      en: 'Legal Rights Protection',
      kn: 'ಕಾನೂನು ರಕ್ಷಣೆ',
      hi: 'कानूनी सुरक्षा',
      te: 'చట్టపరమైన రక్షణ',
      ta: 'சட்டரீதியான பாதுகாப்பு',
      bn: 'আইনি সুরক্ষা'
    },
    titleNative: {
      en: 'Facing arbitrary eviction or police harassment?',
      kn: 'ಅಕ್ರಮ ಸ್ಥಳಾಂತರ ಅಥವಾ ಕಿರುಕುಳ ಎದುರಿಸುತ್ತಿದ್ದೀರಾ?',
      hi: 'अनधिकृत बेदखली या पुलिस परेशानी का सामना कर रहे हैं?',
      te: 'అక్రమంగా తొలగింపు లేదా ఇబ్బందులు ఎదుర్కొంటున్నారా?',
      ta: 'அத்துமீறி வெளியேற்றம் அல்லது தொல்லையை எதிர்கொள்கிறீர்களா?',
      bn: 'অন্যায় উচ্ছেদ বা সমস্যার সম্মুখীন হচ্ছেন?'
    },
    descNative: {
      en: 'Know your statutory rights under Section 18(3) of the Street Vendors Act 2014: 30-day notice is mandatory.',
      kn: 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಕಾಯ್ದೆ 2014 ರ ಸೆಕ್ಷನ್ 18(3) ಪ್ರಕಾರ 30 ದಿನಗಳ ಮುನ್ಸೂಚನೆ ಕಡ್ಡಾಯವಾಗಿದೆ.',
      hi: 'स्ट्रीट वेंडर्स अधिनियम 2014 की धारा 18(3) के अनुसार 30 दिन का नोटिस अनिवार्य है।',
      te: 'స్ట్రీట్ వెండర్స్ చట్టం 2014 సెక్షన్ 18(3) ప్రకారం 30 రోజుల నోటీసు చట్టరీత్యా తప్పనిసరి.',
      ta: 'தெருவோர வியாபாரிகள் சட்டம் 2014 பிரிவு 18(3)ன்படி 30 நாள் நோட்டீஸ் கட்டாயமாகும்.',
      bn: 'স্ট্রিট ভেন্ডর আইন ২০১৪-এর ১৮(৩) ধারা অনুযায়ী ৩০ দিনের আইনি নোটিশ বাধ্যতামূলক।'
    }
  },
  {
    id: 'offline_audio',
    icon: <FileText className="w-5 h-5 text-blue-600" />,
    badgeNative: {
      en: 'Download Receipt',
      kn: 'ರಸೀದಿ ಡೌನ್‌ಲೋಡ್',
      hi: 'रसीद डाउनलोड',
      te: 'రసీదు డౌన్‌లోడ్',
      ta: 'ரசீது பதிவிறக்கம்',
      bn: 'রসিদ ডাউনলোড'
    },
    titleNative: {
      en: 'Need an Indic language PDF rights card or applied slip?',
      kn: 'ಪ್ರಾದೇಶಿಕ ಭಾಷೆಯ ಹಕ್ಕುಗಳ ಕಾರ್ಡ್ ಅಥವಾ ಅರ್ಜಿ ರಶೀದಿ ಬೇಕೇ?',
      hi: 'क्षेत्रीय भाषा में अधिकार कार्ड या आवेदन रसीद चाहिए?',
      te: 'ప్రాంతీయ భాషలో హక్కుల కార్డు లేదా దరఖాస్తు రసీదు కావాలా?',
      ta: 'பிராந்திய மொழி உரிமைகள் அட்டை அல்லது விண்ணப்ப ரசீது தேவையா?',
      bn: 'আঞ্চলিক ভাষায় অধিকার কার্ড বা আবেদন রসিদ দরকার?'
    },
    descNative: {
      en: 'Generate watermarked legal slips with high-DPI Unicode fonts in Kannada, Hindi, Tamil, Telugu & Bengali.',
      kn: 'ಕನ್ನಡ, ಹಿಂದಿ, ತಮಿಳು, ತೆಲುಗು ಮತ್ತು ಬೆಂಗಾಲಿ ಭಾಷೆಯಲ್ಲಿ ಮುದ್ರಿಸಬಹುದಾದ ಅಧಿಕೃತ ರಸೀದಿ.',
      hi: 'कन्नड़, हिंदी, तमिल, तेलुगु और बंगाली में उच्च गुणवत्ता वाली कानूनी पर्ची तैयार करें।',
      te: 'కన్నడ, హిందీ, తమిళం, తెలుగు మరియు బెంగాలీలో అధికారిక ముద్రతో కూడిన రశీదు.',
      ta: 'தமிழ் மற்றும் அனைத்து பிராந்திய மொழிகளிலும் தரமான அதிகாரப்பூர்வ ரசீது.',
      bn: 'বাংলা ও অন্যান্য ভাষায় উচ্চ মানের ডিজিটাল আইনি স্লিপ ডাউনলোড করুন।'
    }
  },
  {
    id: 'reset_all',
    icon: <RotateCcw className="w-5 h-5 text-purple-600" />,
    badgeNative: {
      en: 'New Session',
      kn: 'ಹೊಸ ಸೆಷನ್',
      hi: 'नया सत्र',
      te: 'కొత్త సెషన్',
      ta: 'புதிய அமர்வு',
      bn: 'নতুন সেশন'
    },
    titleNative: {
      en: 'Test another citizen case or start fresh?',
      kn: 'ಬೇರೆ ಸನ್ನಿವೇಶ ಪರೀಕ್ಷಿಸಲು ಅಥವಾ ಮರುಹೊಂದಿಸಲು ಬೇಕೇ?',
      hi: 'किसी अन्य मामले का परीक्षण करें या नए सिरे से शुरू करें?',
      te: 'మరొక సమస్యను పరీక్షించాలా లేదా రీసెట్ చేయాలా?',
      ta: 'வேறு பயனாளரை சோதிக்க அல்லது புதிதாக தொடங்க வேண்டுமா?',
      bn: 'অন্য কোনো ব্যক্তির জন্য পরীক্ষা করবেন বা রিসেট করবেন?'
    },
    descNative: {
      en: 'Clears form data safely with Zero-Persistence compliance and resets the voice interview.',
      kn: 'ಶೂನ್ಯ ಡೇಟಾ ಸಂಗ್ರಹಣೆಯೊಂದಿಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಡೇಟಾವನ್ನು ತೆರವುಗೊಳಿಸಿ ಮರುಪ್ರಾರಂಭಿಸುತ್ತದೆ.',
      hi: 'शून्य डेटा संचय नीति के साथ सुरक्षित रूप से इनपुट मिटाएं और रीसेट करें।',
      te: 'సురక్షితంగా డేటాను తొలగించి మొదటి నుంచి ప్రారంభించండి.',
      ta: 'பாதுகாப்பாக மீட்டமைத்து புதிதாக பேசத் தொடங்குங்கள்.',
      bn: 'সুরক্ষিতভাবে ডেটা মুছে ফেলে নতুন করে শুরু করুন।'
    }
  }
];

export const AIHelpdeskModal: React.FC<AIHelpdeskModalProps> = ({
  isOpen,
  onClose,
  languageCode,
  onSelectAction
}) => {
  if (!isOpen) return null;

  const lang = languageCode || 'en';

  const headingText = 
    lang === 'kn' ? 'AI ಸಹಾಯವಾಣಿ (AI Citizen Helpdesk)' :
    lang === 'hi' ? 'AI सहायता केंद्र (AI Citizen Helpdesk)' :
    lang === 'te' ? 'AI సహాయ కేంద్రం (AI Citizen Helpdesk)' :
    lang === 'ta' ? 'AI உதவி மையம் (AI Citizen Helpdesk)' :
    lang === 'bn' ? 'AI হেল্পডেস্ক (AI Citizen Helpdesk)' :
    'AI Citizen Helpdesk & Grievance Support';

  const subText = 
    lang === 'kn' ? 'ನಮಸ್ಕಾರ! ಕವಚ ವಾಣಿ ನಿಮ್ಮ ರಕ್ಷಣೆಗೆ ಸದಾ ಸಿದ್ಧ. ನಿಮಗೆ ಯಾವ ವಿಷಯದಲ್ಲಿ ಸಹಾಯ ಬೇಕು?' :
    lang === 'hi' ? 'नमस्ते! कवच वाणी आपकी सहायता के लिए तैयार है। आपको किस समस्या में मदद चाहिए?' :
    lang === 'te' ? 'నమస్కారం! కవచ్ వాణి మీకు సహాయం చేయడానికి సిద్ధంగా ఉంది. మీకు ఏ సమస్యలో సహాయం కావాలి?' :
    lang === 'ta' ? 'வணக்கம்! கவச் வாணி உங்களுக்கு உதவ தயாராக உள்ளது. உங்களுக்கு என்ன உதவி தேவை?' :
    lang === 'bn' ? 'নমস্কার! কবচ বাণী আপনার সাহায্যে প্রস্তুত। আপনার কী ধরনের সহায়তা প্রয়োজন?' :
    'Hello! How can Kavach Vaani assist you today? Select your inquiry below:';

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative overflow-hidden">
        {/* Top Decorative accent banner */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-teal-500 to-[#046A38]" />

        {/* Header */}
        <div className="flex items-center justify-between pt-1 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-emerald-100 text-[#046A38] border border-emerald-300">
              <Bot className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                  Online 24/7 AI Assistant
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                {headingText}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bot Message Bubble */}
        <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 mb-4 flex items-start gap-2.5 text-xs text-slate-700 font-medium leading-relaxed">
          <MessageSquare className="w-4 h-4 text-[#046A38] shrink-0 mt-0.5" />
          <p>{subText}</p>
        </div>

        {/* Options Grid */}
        <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {HELPDESK_OPTIONS.map((opt) => {
            const title = opt.titleNative[lang] || opt.titleNative['en'];
            const desc = opt.descNative[lang] || opt.descNative['en'];
            const badge = opt.badgeNative[lang] || opt.badgeNative['en'];

            return (
              <button
                key={opt.id}
                onClick={() => {
                  onSelectAction(opt.id);
                  onClose();
                }}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 transition-all active:scale-98 cursor-pointer group flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-white border border-slate-200 shrink-0 group-hover:border-emerald-300 shadow-2xs mt-0.5">
                    {opt.icon}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 mb-1">
                      {badge}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#046A38] transition-colors leading-snug">
                      {title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#046A38] group-hover:translate-x-0.5 transition-all shrink-0 mt-2" />
              </button>
            );
          })}
        </div>

        {/* Grievance Helpline Support Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5 font-semibold">
            <PhoneCall className="w-3.5 h-3.5 text-[#046A38]" />
            <span>National PM SVANidhi Helpline:</span>
            <strong className="text-slate-800 font-mono">1800-11-1979</strong>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
