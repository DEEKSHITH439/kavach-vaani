import React from 'react';
import { 
  Scale, 
  ShieldAlert, 
  FileCheck, 
  Building2, 
  PhoneCall, 
  AlertOctagon, 
  CheckCircle2, 
  X, 
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { LocaleTranslations } from '../locales';

interface VendorRightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  languageCode: string;
  t: LocaleTranslations;
}

interface StatutoryRight {
  section: string;
  titleNative: Record<string, string>;
  descNative: Record<string, string>;
  authority: string;
}

const STATUTORY_RIGHTS: StatutoryRight[] = [
  {
    section: 'Section 18(3) - Protection from Arbitrary Eviction',
    authority: 'Street Vendors Act, 2014',
    titleNative: {
      en: 'Mandatory 30-Day Prior Written Notice Before Relocation',
      kn: 'ಸ್ಥಳಾಂತರಿಸುವ ಮೊದಲು 30 ದಿನಗಳ ಕಡ್ಡಾಯ ಲಿಖಿತ ಮುನ್ಸೂಚನೆ',
      hi: 'पुनर्वास से पहले अनिवार्य 30 दिनों का पूर्व लिखित नोटिस',
      te: 'తరలించడానికి ముందు తప్పనిసರಿగా 30 రోజుల ముందస్తు లిఖితపూర్వక నోటీసు',
      ta: 'இடமாற்றத்திற்கு முன் கட்டாய 30 நாள் எழுத்துப்பூர்வ அறிவிப்பு',
      bn: 'স্থানান্তরের পূর্বে বাধ্যতামূলক ৩০ দিনের লিখিত নোটিশ'
    },
    descNative: {
      en: 'No street vendor holding a Certificate of Vending (CoV) or Letter of Recommendation (LoR) can be evicted or relocated without a formal 30-day notice issued by the Town Vending Committee (TVC).',
      kn: 'ವೆಂಡಿಂಗ್ ಪ್ರಮಾಣಪತ್ರ (CoV) ಅಥವಾ ಶಿಫಾರಸು ಪತ್ರ (LoR) ಹೊಂದಿರುವ ಯಾವುದೇ ಬೀದಿ ವ್ಯಾಪಾರಿಯನ್ನು 30 ದಿನಗಳ ಮುನ್ಸೂಚನೆ ಇಲ್ಲದೆ ಸ್ಥಳಾಂತರಿಸುವಂತಿಲ್ಲ.',
      hi: 'वेंडिंग प्रमाणपत्र (CoV) या सिफारिश पत्र (LoR) रखने वाले किसी भी स्ट्रीट वेंडर को टाउन वेंडिंग कमेटी के 30 दिनों के औपचारिक नोटिस के बिना नहीं हटाया जा सकता।',
      te: 'వెండింగ్ సర్టిఫికేట్ లేదా సిఫార్సు లేఖ ఉన్న వీధి వ్యాపారులను 30 రోజుల నోటీసు లేకుండా తొలగించడం చట్టవిరుద్ధం.',
      ta: 'விற்பனைச் சான்றிதழ் உள்ள எந்தவொரு தெருவோர வியாபாரியையும் 30 நாள் முன் அறிவிப்பின்றி அகற்ற முடியாது.',
      bn: 'ভেন্ডিং সার্টিফিকেটধারীদের ৩০ দিনের সরকারি নোটিশ ব্যতীত উচ্ছেদ করা সম্পূর্ণ বেআইনি।'
    }
  },
  {
    section: 'Section 3(3) - Non-Eviction Guarantee Until Survey',
    authority: 'Town Vending Committee (TVC)',
    titleNative: {
      en: 'Protection from Eviction Until Survey Completion',
      kn: 'ಸರ್ವೇ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಸ್ಥಳಾಂತರದಿಂದ ರಕ್ಷಣೆ',
      hi: 'सर्वेक्षण पूरा होने तक बेदखली से सुरक्षा',
      te: 'సర్వే పూర్తయ్యే వరకు తొలగింపు నుండి రక్షణ',
      ta: 'கணக்கெடுப்பு முடியும் வரை வெளியேற்றப்பட மாட்டார்கள்',
      bn: 'জরিপ শেষ না হওয়া পর্যন্ত উচ্ছেদ থেকে সুরক্ষা'
    },
    descNative: {
      en: 'Until the statutory street vendor survey is completed and certificates issued, no existing street vendor can be forcibly evicted from vending zones.',
      kn: 'ಶಾಸನಬದ್ಧ ಬೀದಿ ವ್ಯಾಪಾರಿ ಸಮೀಕ್ಷೆ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಹಾಲಿ ವ್ಯಾಪಾರಿಗಳನ್ನು ಬಲವಂತವಾಗಿ ಹೊರಹಾಕಲು ಪುರಸಭೆ ಅಥವಾ ಪೋಲೀಸರಿಗೆ ಹಕ್ಕಿಲ್ಲ.',
      hi: 'सड़क विक्रेता सर्वेक्षण पूरा होने और प्रमाण पत्र जारी होने तक, किसी भी मौजूदा विक्रेता को जबरन नहीं हटाया जा सकता।',
      te: 'సర్వే పూర్తయ్యే వరకు ప్రస్తుతం వ్యాపారం చేసుకుంటున్న వారిని తొలగించడానికి అనుమతి లేదు.',
      ta: 'கணக்கெடுப்பு நிறைவடையும் வரை இருக்கும் விற்பனையாளர்களை வலுக்கட்டாயமாக வெளியேற்ற முடியாது.',
      bn: 'আইনি জরিপ সম্পন্ন না হওয়া পর্যন্ত কোনো হকারকে জোরপূর্বক উচ্ছেদ করা যাবে না।'
    }
  },
  {
    section: 'Section 19 - Protection of Confiscated Goods',
    authority: 'Municipal Seizure Protocol',
    titleNative: {
      en: 'Right to Itemized Seizure Receipt & Release',
      kn: 'ವಶಪಡಿಸಿಕೊಂಡ ಸರಕುಗಳ ಅಧಿಕೃತ ರಸೀದಿ ಮತ್ತು ಬಿಡುಗಡೆ ಹಕ್ಕು',
      hi: 'जब्त सामान की रसीद और त्वरित वापसी का अधिकार',
      te: 'స్వాధీనం చేసుకున్న వస్తువుల రశీదు మరియు విడుదల పొందే హక్కు',
      ta: 'பறிமுதல் செய்யப்பட்ட பொருட்களுக்கான ரசீது மற்றும் மீட்பு உரிமை',
      bn: 'জব্দ করা মালামালের লিখিত রসিদ ও ফেরতের অধিকার'
    },
    descNative: {
      en: 'If goods are seized by municipal officials, they must immediately provide an itemized list. Perishable goods must be released within hours upon nominal fee payment.',
      kn: 'ಪುರಸಭೆಯವರು ಸರಕುಗಳನ್ನು ವಶಪಡಿಸಿಕೊಂಡರೆ, ತಕ್ಷಣವೇ ಪಟ್ಟಿಯನ್ನು ನೀಡಬೇಕು ಮತ್ತು ಹಾಳಾಗುವ ಸರಕುಗಳನ್ನು ತಕ್ಷಣ ಬಿಡುಗಡೆ ಮಾಡಬೇಕು.',
      hi: 'यदि सामान जब्त किया जाता है, तो अधिकारियों को तुरंत सूची देनी होगी। नाशवान वस्तुओं को मामूली शुल्क पर तुरंत छोड़ा जाना चाहिए।',
      te: 'వస్తువులు జప్తు చేస్తే వెంటనే రశీదు ఇవ్వాలి. పాడైపోయే ఆహార పదార్థాలను వెంటనే విడుదల చేయాలి.',
      ta: 'பொருட்கள் பறிமுதல் செய்யப்பட்டால் உடனடியாக பட்டியல் வழங்கப்பட வேண்டும்.',
      bn: 'মালামাল জব্দ করা হলে তৎক্ষণাৎ লিখিত তালিকা দিতে হবে এবং পচনশীল পণ্য দ্রুত ফেরত দিতে হবে।'
    }
  },
  {
    section: 'PM SVANidhi Financial Tranches - Working Capital',
    authority: 'MoHUA & Scheduled Commercial Banks',
    titleNative: {
      en: 'Collateral-Free Credit & 7% p.a. Interest Subsidy',
      kn: 'ಶೂನ್ಯ ಭದ್ರತೆ ಸಾಲ ಮತ್ತು 7% ಬಡ್ಡಿ ಸಹಾಯಧನ',
      hi: 'संपार्श्विक-मुक्त ऋण और 7% वार्षिक ब्याज सब्सिडी',
      te: 'పూచీకత్తు లేని రుణం మరియు 7% వడ్డీ సబ్సిడీ',
      ta: 'பிணையில்லா கடன் மற்றும் 7% வட்டி மானியம்',
      bn: 'জামানতমুক্ত ঋণ এবং বার্ষিক ৭% সুদ ভর্তুকি'
    },
    descNative: {
      en: 'Street vendors are legally entitled to ₹15,000 (1st tranche) ➔ ₹25,000 (2nd tranche) ➔ ₹50,000 (3rd tranche). Timely digital repayments unlock a direct 7% per annum interest subsidy transferred to your bank account.',
      kn: 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳು ₹15,000 (1ನೇ ಕಂತು), ₹25,000 (2ನೇ ಕಂತು) ಮತ್ತು ₹50,000 (3ನೇ ಕಂತು) ಸಾಲ ಪಡೆಯಲು ಅರ್ಹರು.',
      hi: 'विक्रेता ₹15,000 (पहली किस्त), ₹25,000 (दूसरी किस्त) और ₹50,000 (तीसरी किस्त) ऋण पाने के हकदार हैं।',
      te: 'వీధి వ్యాపారులు ₹15,000, ₹25,000 మరియు ₹50,000 రుణాలను 3 విడతల్లో పొందవచ్చు.',
      ta: '₹15,000 (1வது தவணை), ₹25,000 (2வது) மற்றும் ₹50,000 (3வது) கடன் பெற சட்டப்பூர்வ உரிமை உண்டு.',
      bn: 'হকাররা ₹১৫,০০০, ₹২৫,০০০ এবং ₹৫০,০০০ পর্যন্ত ঋণ ও ৭% সুদ ভর্তুকি পাওয়ার যোগ্য।'
    }
  }
];

export const VendorRightsModal: React.FC<VendorRightsModalProps> = ({
  isOpen,
  onClose,
  languageCode
}) => {
  if (!isOpen) return null;

  const lang = languageCode || 'en';

  const modalTitle = 
    lang === 'kn' ? 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಶಾಸನಬದ್ಧ ಹಕ್ಕುಗಳು (Street Vendor Rights)' :
    lang === 'hi' ? 'सड़क विक्रेताओं के वैधानिक अधिकार (Street Vendor Rights)' :
    lang === 'te' ? 'వీధి వ్యాపారుల చట్టపరమైన హక్కులు (Street Vendor Rights)' :
    lang === 'ta' ? 'தெருவோர வியாபாரிகளின் சட்டப்பூர்வ உரிமைகள்' :
    lang === 'bn' ? 'স্ট্রিট ভেন্ডরদের আইনি অধিকার (Street Vendor Rights)' :
    'Street Vendors Statutory Rights & Legal Protections';

  const modalSubtitle = 
    lang === 'kn' ? 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಕಾಯ್ದೆ 2014 ಮತ್ತು ಪಿಎಂ ಸ್ವನಿಧಿ ಯೋಜನೆಯಡಿ ಖಾತರಿಪಡಿಸಲಾದ ಹಕ್ಕುಗಳು' :
    lang === 'hi' ? 'स्ट्रीट वेंडर्स (आजीविका संरक्षण और विनियमन) अधिनियम 2014 और पीएम स्वनिधि के अंतर्गत अधिकार' :
    lang === 'te' ? 'వీధి వ్యాపారుల చట్టం 2014 మరియు పీఎం స్వనిధి పథకం కింద మీ హక్కులు' :
    lang === 'ta' ? 'தெருவோர வியாபாரிகள் சட்டம் 2014 மற்றும் பிஎம் ஸ்வநிதி திட்டத்தின் கீழ் உரிமைகள்' :
    lang === 'bn' ? 'স্ট্রিট ভেন্ডর আইন ২০১৪ এবং পিএম স্বনিধি প্রকল্পের অধীনে সুরক্ষিত অধিকার' :
    'Guaranteed protections under The Street Vendors Act 2014 and PM SVANidhi scheme guidelines';

  return (
    <div 
      className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl relative overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Saffron / Green Saffron Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-amber-400 to-[#046A38]" />

        {/* Header */}
        <div className="flex items-start justify-between pt-1 pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
              <Scale className="w-6 h-6 stroke-[2.3]" />
            </span>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#046A38] text-[10px] font-black uppercase tracking-wider mb-1">
                <ShieldAlert className="w-3 h-3" />
                <span>The Street Vendors Act, 2014</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {modalTitle}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {modalSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Rights Cards */}
        <div className="space-y-3.5 my-4 overflow-y-auto pr-1 flex-1">
          {STATUTORY_RIGHTS.map((r, idx) => {
            const title = r.titleNative[lang] || r.titleNative['en'];
            const desc = r.descNative[lang] || r.descNative['en'];

            return (
              <div 
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-300 transition-all space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#046A38] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {r.section}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {r.authority}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                  {title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {desc}
                </p>
              </div>
            );
          })}

          {/* Legal Emergency Contacts Box */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs text-emerald-950 font-medium">
            <div className="flex items-center gap-2 font-bold text-[#046A38]">
              <PhoneCall className="w-4 h-4" />
              <span>Official Grievance & Legal Helplines</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
              <div className="p-2 bg-white rounded-xl border border-emerald-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">PM SVANidhi Grievance</span>
                <strong className="text-slate-900 font-mono text-xs">1800-11-1979 (Toll Free)</strong>
              </div>
              <div className="p-2 bg-white rounded-xl border border-emerald-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Local Authority Redressal</span>
                <span className="text-slate-900 font-semibold">Town Vending Committee (TVC) / ULB</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0 text-xs">
          <a
            href="https://pmsvanidhi.mohua.gov.in"
            target="_blank"
            rel="noreferrer"
            className="text-[#046A38] font-bold flex items-center gap-1 hover:underline text-[11px]"
          >
            <span>Official Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#046A38] hover:bg-[#03542c] text-white text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95"
          >
            {lang === 'kn' ? 'ಮುಚ್ಚಿ (Close)' : lang === 'hi' ? 'बंद करें (Close)' : lang === 'te' ? 'మూసివేయి (Close)' : 'Understood & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
