import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { VoiceEngine, SUPPORTED_LANGUAGES, VoiceOption, PlaybackState, AudioScenario } from './lib/voiceEngine';
import { Scheme, matchSchemeByIntent, SCHEMES_DATABASE } from './lib/schemeRules';
import { getLocale, LocaleTranslations } from './locales';
import { VoiceVisualizer } from './components/VoiceVisualizer';
import { LanguageSelector } from './components/LanguageSelector';
import { SchemeCard } from './components/SchemeCard';
import { AudioRightsCard } from './components/AudioRightsCard';
import { LiveApplicationCard } from './components/LiveApplicationCard';
import { DownloadCenter } from './components/DownloadCenter';
import { ApplicationTracker } from './components/ApplicationTracker';
import { GuidedTour } from './components/GuidedTour';
import { AIHelpdeskModal } from './components/AIHelpdeskModal';
import { VendorRightsModal } from './components/VendorRightsModal';
import { FormSubmissionData } from './lib/documentGenerator';
import { 
  Shield, 
  RefreshCw, 
  Volume2, 
  Key, 
  Check, 
  HelpCircle, 
  Radio, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  Info, 
  CheckCircle2, 
  HeartHandshake, 
  Landmark, 
  Compass, 
  FileCheck, 
  ChevronDown, 
  ChevronUp, 
  Bot,
  Scale
} from 'lucide-react';

export function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<VoiceOption>(SUPPORTED_LANGUAGES[0]);
  const [t, setT] = useState<LocaleTranslations>(getLocale(SUPPORTED_LANGUAGES[0].code));
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [spokenTranscript, setSpokenTranscript] = useState<string>('');
  
  // Real-time audio source indicator
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    source: 'none',
    languageCode: 'kn',
    languageLabel: 'ಕನ್ನಡ (Kannada)'
  });

  // App Stage: 'INTENT' -> 'SCHEME_MATCHED' -> 'CONSENT' -> 'INTERVIEW' -> 'CONFIRMATION' -> 'RIGHTS_CARD'
  const [stage, setStage] = useState<'INTENT' | 'SCHEME_MATCHED' | 'CONSENT' | 'INTERVIEW' | 'CONFIRMATION' | 'RIGHTS_CARD'>('INTENT');
  
  // Matched Scheme
  const [matchedScheme, setMatchedScheme] = useState<Scheme | null>(null);
  const [matchReason, setMatchReason] = useState<string>('');

  // Voice Interview Fields - Privacy Safe: Stores minimal necessary fields with masking
  const [interviewStep, setInterviewStep] = useState<number>(0);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: '',
    occupation: '',
    covStatus: '',
    aadhaarLast4: '',
    bankAccountLast4: '',
    upiId: ''
  });

  const [applicationId, setApplicationId] = useState<string>('');
  const [exampleQueriesOpen, setExampleQueriesOpen] = useState<boolean>(true);
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showTourModal, setShowTourModal] = useState<boolean>(false);
  const [showHelpdeskModal, setShowHelpdeskModal] = useState<boolean>(false);
  const [showRightsModal, setShowRightsModal] = useState<boolean>(false);
  const [geminiKey, setGeminiKey] = useState<string>('');
  const [keySaved, setKeySaved] = useState<boolean>(false);

  const voiceEngineRef = useRef<VoiceEngine | null>(null);
  const isSpeakingRef = useRef<boolean>(false);

  // Initialize Voice Engine and Locale
  useEffect(() => {
    const initialLocale = getLocale(selectedLanguage.code);
    setT(initialLocale);
    setStatusMessage(initialLocale.voiceEngine.tapMicToSpeak);

    voiceEngineRef.current = new VoiceEngine(selectedLanguage.code, (state) => {
      setPlaybackState(state);
      setIsSpeaking(state.isPlaying);
      isSpeakingRef.current = state.isPlaying;
    });

    return () => {
      if (voiceEngineRef.current) {
        voiceEngineRef.current.stopListening();
        voiceEngineRef.current.stopSpeaking();
      }
    };
  }, []);

  const handleLanguageChange = (lang: VoiceOption) => {
    if (voiceEngineRef.current) {
      voiceEngineRef.current.stopListening();
      voiceEngineRef.current.stopSpeaking();
    }
    setIsListening(false);
    setIsSpeaking(false);
    isSpeakingRef.current = false;

    setSelectedLanguage(lang);
    const newLocale = getLocale(lang.code);
    setT(newLocale);
    setStatusMessage(newLocale.voiceEngine.speakingToYou);

    if (voiceEngineRef.current) {
      voiceEngineRef.current.setLanguage(lang.code);
    }

    const greetingText = newLocale.scripts.greeting;
    speakResponse(greetingText, 'greeting', undefined, newLocale);
  };

  const speakResponse = (
    text: string, 
    scenario?: AudioScenario, 
    onDone?: () => void,
    customLocale?: LocaleTranslations
  ) => {
    if (!voiceEngineRef.current) return;

    const currentLocale = customLocale || t;

    voiceEngineRef.current.stopListening();
    setIsListening(false);

    setIsSpeaking(true);
    isSpeakingRef.current = true;
    setStatusMessage(currentLocale.voiceEngine.speakingToYou);

    voiceEngineRef.current.speak(text, {
      scenario,
      onEnd: () => {
        setTimeout(() => {
          setIsSpeaking(false);
          isSpeakingRef.current = false;
          setStatusMessage(currentLocale.voiceEngine.tapMicToReply);
          if (onDone) onDone();
        }, 400);
      },
      onError: (errMsg: string) => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        setStatusMessage(errMsg);
      }
    });
  };

  const handleMicToggle = () => {
    if (!voiceEngineRef.current) return;

    if (isSpeakingRef.current) {
      voiceEngineRef.current.stopSpeaking();
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    }

    if (isListening) {
      voiceEngineRef.current.stopListening();
      setIsListening(false);
      setStatusMessage(t.voiceEngine.listeningPaused);
      return;
    }

    setStatusMessage(t.voiceEngine.listeningActive);
    setIsListening(true);

    voiceEngineRef.current.startListening(
      (text, isFinal) => {
        setSpokenTranscript(text);
        if (isFinal) {
          setIsListening(false);
          processUserVoiceInput(text);
        }
      },
      (err) => {
        setIsListening(false);
        setStatusMessage(err);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const isGreetingQuery = (input: string): boolean => {
    const clean = input.toLowerCase().trim().replace(/[.,!?;:]/g, '');
    const greetingWords = [
      'hi', 'hello', 'hey', 'namaste', 'namaskara', 'namaskaram', 'vanakkam', 'nomoshkar',
      'halo', 'hai', 'hlo', 'hii', 'hiii', 'good morning', 'good afternoon', 'good evening',
      'नमस्ते', 'हेलो', 'हाय', 'ನಮಸ್ಕಾರ', 'ಹಲೋ', 'வணக்கம்', 'ஹலோ', 'నమస్కారం', 'హలో', 'নমস্কার', 'হ্যালো'
    ];
    return greetingWords.some(w => clean === w || clean.startsWith(w + ' ') || clean.endsWith(' ' + w));
  };

  const getGreetingReply = (langCode: string): string => {
    switch (langCode) {
      case 'kn':
        return 'ನಮಸ್ಕಾರ! ನಾನು ಕವಚ ವಾಣಿ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು? ನಿಮ್ಮ ಕೆಲಸ ಮತ್ತು ಸಾಲ ಅಥವಾ ಸರ್ಕಾರದ ನೆರವು ಬೇಕಿದ್ದರೆ ತಿಳಿಸಿ.';
      case 'hi':
        return 'नमस्ते! मैं कवच वाणी हूँ। मैं आपकी क्या मदद कर सकती हूँ? कृपया बताएं कि आप क्या काम करते हैं और आपको किस योजना या सहायता की आवश्यकता है।';
      case 'te':
        return 'నమస్కారం! నేను కవచ్ వాణి. నేను మీకు ఎలా సహాయపడగలను? మీ వ్యాపారం లేదా అవసరమైన ప్రభుత్వ పథకం గురించి చెప్పండి.';
      case 'ta':
        return 'வணக்கம்! நான் கவச் வாணி. உங்களுக்கு நான் எவ்வாறு உதவ முடியும்? உங்கள் தொழில் மற்றும் தேவைப்படும் அரசு உதவி பற்றி கூறுங்கள்.';
      case 'bn':
        return 'নমস্কার! আমি কবচ বাণী। আমি আপনাকে কীভাবে সাহায্য করতে পারি? আপনার কাজ এবং কী ধরনের সরকারি সহায়তা প্রয়োজন বলুন।';
      case 'en':
      default:
        return 'Hello! I am Kavach Vaani. How can I help you today? Please tell me what work you do and what government scheme or loan assistance you need.';
    }
  };

  const processUserVoiceInput = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    if (stage === 'INTENT') {
      // Check if user is saying Hi / Hello / Greeting
      if (isGreetingQuery(text)) {
        const reply = getGreetingReply(selectedLanguage.code);
        speakResponse(reply, 'greeting');
        return;
      }

      const match = matchSchemeByIntent(text, selectedLanguage.code);
      setMatchedScheme(match.scheme);
      setMatchReason(match.matchedReason);

      setFormData(prev => ({
        ...prev,
        occupation: match.extractedEntities.occupation || prev.occupation || 'Informal Worker',
        location: match.extractedEntities.location || prev.location || 'Bengaluru'
      }));

      setStage('SCHEME_MATCHED');

      // Use verified localized scheme explanation
      const explanation = t.scripts.schemeExplanation;
      speakResponse(explanation, 'scheme_match');
      return;
    }

    if (stage === 'CONSENT') {
      const lower = text.toLowerCase();
      if (
        lower.includes('haan') || lower.includes('yes') || lower.includes('sari') || 
        lower.includes('ha') || lower.includes('houdu') || lower.includes('aam') ||
        lower.includes('agree') || lower.includes('ಹೌದು') || lower.includes('हाँ') ||
        lower.includes('சரி') || lower.includes('হ্যাঁ')
      ) {
        proceedToInterview();
      } else {
        speakResponse(
          selectedLanguage.code === 'kn' 
            ? "ಮುಂದುವರಿಯಲು ದಯವಿಟ್ಟು 'ಹೌದು' ಎಂದು ಹೇಳಿ, ಅಥವಾ ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ನಿಲ್ಲಿಸಬಹುದು."
            : selectedLanguage.code === 'hi'
            ? "आगे बढ़ने के लिए कृपया 'हाँ' कहें, या आप कभी भी रोक सकते हैं।"
            : "Please confirm with Yes / Haan to proceed, or you may stop anytime."
        );
      }
      return;
    }

    if (stage === 'INTERVIEW') {
      handleInterviewAnswer(text);
      return;
    }

    if (stage === 'CONFIRMATION') {
      const lower = text.toLowerCase();
      if (
        lower.includes('haan') || lower.includes('yes') || lower.includes('sari') || 
        lower.includes('ha') || lower.includes('thik') || lower.includes('submit') || 
        lower.includes('maadi') || lower.includes('houdu') || lower.includes('ಹೌದು') || 
        lower.includes('हाँ') || lower.includes('சரி') || lower.includes('হ্যাঁ')
      ) {
        finalizeApplication();
      } else {
        speakResponse(t.scripts.confirmSummary);
      }
    }
  };

  const promptConsentStage = () => {
    setStage('CONSENT');
    const consentText = t.scripts.consentIntro;
    speakResponse(consentText, 'interview_intro');
  };

  const interviewFieldKeys = ['fullName', 'phone', 'location', 'covStatus', 'aadhaarLast4', 'bankAccountLast4'] as const;

  const proceedToInterview = () => {
    setStage('INTERVIEW');
    setInterviewStep(0);
    const firstPrompt = t.interview.prompts.fullName;
    speakResponse(firstPrompt);
  };

  const handleInterviewAnswer = (answer: string) => {
    const currentKey = interviewFieldKeys[interviewStep];

    let sanitizedAnswer = answer;
    if (currentKey === 'aadhaarLast4' || currentKey === 'bankAccountLast4') {
      const digits = answer.replace(/\D/g, '');
      sanitizedAnswer = digits.length >= 4 ? digits.slice(-4) : digits || answer;
    }

    setFormData(prev => ({
      ...prev,
      [currentKey]: sanitizedAnswer
    }));

    if (interviewStep < interviewFieldKeys.length - 1) {
      const nextStep = interviewStep + 1;
      setInterviewStep(nextStep);
      const nextKey = interviewFieldKeys[nextStep];
      const nextPrompt = t.interview.prompts[nextKey];
      speakResponse(nextPrompt);
    } else {
      setStage('CONFIRMATION');
      speakResponse(t.scripts.confirmSummary);
    }
  };

  const finalizeApplication = () => {
    const newId = `KV-${selectedLanguage.code.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    setApplicationId(newId);

    const activeScheme = matchedScheme || SCHEMES_DATABASE[0];
    if (!matchedScheme) {
      setMatchedScheme(activeScheme);
    }

    setStage('RIGHTS_CARD');

    try {
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    const rightsSpeech = activeScheme.legalRightsAudioText[selectedLanguage.code] || 
      activeScheme.legalRightsAudioText['en'] || 
      t.scripts.schemeExplanation;
    speakResponse(rightsSpeech, 'rights_card');

    // Smoothly scroll down so the user immediately sees the generated Rights Card & Download Center
    setTimeout(() => {
      const rightsElement = document.getElementById('audio-rights-card-section');
      if (rightsElement) {
        rightsElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 200);
  };

  const handleReset = () => {
    if (voiceEngineRef.current) {
      voiceEngineRef.current.stopSpeaking();
      voiceEngineRef.current.stopListening();
    }
    setIsListening(false);
    setIsSpeaking(false);
    isSpeakingRef.current = false;
    setStage('INTENT');
    setSpokenTranscript('');
    setMatchedScheme(null);
    setInterviewStep(0);
    setFormData({
      fullName: '',
      phone: '',
      location: '',
      occupation: '',
      covStatus: '',
      aadhaarLast4: '',
      bankAccountLast4: '',
      upiId: ''
    });
    setApplicationId('');
    setStatusMessage(t.voiceEngine.tapMicToSpeak);
  };

  const handleQuickDemoTrigger = (preset: 'street-vendor' | 'accident' | 'construction') => {
    let prompt = '';
    if (preset === 'street-vendor') {
      prompt = selectedLanguage.code === 'kn'
        ? 'ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ಚಹಾ ಅಂಗಡಿ ನಡೆಸುತ್ತಿದ್ದೇನೆ, ₹15,000 ಸಾಲ ಬೇಕು'
        : selectedLanguage.code === 'hi'
        ? 'मैं लखनऊ में चाय का ठेला लगाता हूँ, ₹15,000 का लोन चाहिए'
        : selectedLanguage.code === 'ta'
        ? 'நான் தெருவோர தள்ளுவண்டி வியாபாரி, தொழில் துவங்க ₹15,000 கடன் கிடைக்குமா?'
        : selectedLanguage.code === 'bn'
        ? 'আমি চায়ের দোকান চালাই, আমার ₹১৫,০০০ চলতি মূলধন ঋণ প্রয়োজন'
        : 'I run a tea stall in Bengaluru, need 15,000 rupees working capital loan';
    } else if (preset === 'accident') {
      prompt = selectedLanguage.code === 'kn'
        ? 'ನಾನು ಆಟೋ ಚಾಲಕ, ಅಪಘಾತವಾಗಿ ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಾಗಿದ್ದೇನೆ, ಉಚಿತ ಚಿಕಿತ್ಸೆ ಬೇಕು'
        : selectedLanguage.code === 'hi'
        ? 'मैं रिक्शा चालक हूँ, पैर में फ्रैक्चर हुआ है, सरकारी अस्पताल में मुफ्त इलाज चाहिए'
        : 'I am an auto driver, met with an accident and need cashless hospital treatment under PM-JAY';
    } else {
      prompt = selectedLanguage.code === 'kn'
        ? 'ನಾನು ಕಟ್ಟಡ ನಿರ್ಮಾಣ ಕಾರ್ಮಿಕ, ಉಪಕರಣ ಕಿಟ್ ಮತ್ತು ಮಕ್ಕಳ ವಿದ್ಯಾರ್ಥಿವೇತನ ಬೇಕು'
        : selectedLanguage.code === 'hi'
        ? 'मैं भवन निर्माण मजदूर हूँ, बच्चों की छात्रवृत्ति और औजार किट चाहिए'
        : 'I am a construction laborer seeking BOCW tool assistance and scholarship';
    }

    setSpokenTranscript(prompt);
    processUserVoiceInput(prompt);
  };

  const submissionPayload: FormSubmissionData = {
    scheme: matchedScheme || SCHEMES_DATABASE[0],
    fullName: formData.fullName || 'Ramesh Kumar (Citizen)',
    phone: formData.phone || '9876543210',
    aadhaarLast4: formData.aadhaarLast4 || '8921',
    location: formData.location || 'Bengaluru, Karnataka',
    occupation: formData.occupation || 'Street Vendor',
    covStatus: formData.covStatus || 'Available for Verification',
    bankAccountLast4: formData.bankAccountLast4 || '6182',
    upiId: formData.upiId || 'ramesh@upi',
    appliedDate: new Date().toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    applicationId: applicationId || `KV-${selectedLanguage.code.toUpperCase()}-782914`,
    isSimulation: true,
    languageCode: selectedLanguage.code
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col items-center pb-20 font-sans relative overflow-x-hidden selection:bg-emerald-600 selection:text-white">
      
      {/* 1. Top MoHUA Bar (Dark Green Bar across top full width) */}
      <div className="w-full bg-[#046A38] text-white py-2 px-4 sm:px-8 flex items-center justify-between text-xs font-semibold shadow-xs">
        <div className="flex items-center gap-2">
          <span>{selectedLanguage.code === 'hi' ? 'पीएम स्वनिधि | आवासन और शहरी कार्य मंत्रालय (MoHUA)' : selectedLanguage.code === 'kn' ? 'ಪಿಎಂ ಸ್ವನಿಧಿ ಯೋಜನೆ | ವಸತಿ ಮತ್ತು ನಗರ ವ್ಯವಹಾರಗಳ ಸಚಿವಾಲಯ (MoHUA)' : selectedLanguage.code === 'te' ? 'పీఎం స్వనిధి పథకం | పట్టణ వ్యవహారాల మంత్రిత్వ శాఖ (MoHUA)' : selectedLanguage.code === 'ta' ? 'பிஎம் ஸ்வநிதி திட்டம் | வீட்டுவசதி அமைச்சகம் (MoHUA)' : selectedLanguage.code === 'bn' ? 'পিএম স্বনিধি প্রকল্প | গৃহায়ণ ও নগর বিষয়ক মন্ত্রক (MoHUA)' : 'PM SVANidhi Scheme | Ministry of Housing & Urban Affairs (MoHUA)'}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setShowRightsModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-all cursor-pointer font-bold border border-white/20 active:scale-95 shadow-2xs"
            title="Know Your Statutory Legal Rights"
          >
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span>{selectedLanguage.code === 'kn' ? 'ನಿಮ್ಮ ಹಕ್ಕುಗಳು (Your Rights)' : selectedLanguage.code === 'hi' ? 'आपके कानूनी अधिकार (Your Rights)' : selectedLanguage.code === 'te' ? 'మీ హక్కులు (Your Rights)' : selectedLanguage.code === 'ta' ? 'உங்கள் உரிமைகள் (Your Rights)' : selectedLanguage.code === 'bn' ? 'আপনার অধিকার (Your Rights)' : 'Your Rights'}</span>
          </button>
          <span className="text-white/40">|</span>
          <button
            onClick={() => setShowHelpdeskModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-all cursor-pointer font-bold border border-white/20 active:scale-95"
            title="Open AI Helpdesk"
          >
            <Bot className="w-3.5 h-3.5 text-amber-300" />
            <span>{selectedLanguage.code === 'kn' ? 'AI ಸಹಾಯವಾಣಿ (Helpdesk)' : selectedLanguage.code === 'hi' ? 'AI सहायता (Helpdesk)' : selectedLanguage.code === 'te' ? 'AI హెల్ప్‌డెస్క్ (Helpdesk)' : selectedLanguage.code === 'ta' ? 'AI உதவி (Helpdesk)' : selectedLanguage.code === 'bn' ? 'AI হেল্পডেস্ক (Helpdesk)' : 'AI Citizen Helpdesk'}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Header & Navbar: Kavach Vaani Logo, subtitle, Track Status, How It Works, Reset */}
      <header className="w-full max-w-6xl flex flex-wrap items-center justify-between py-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <img 
            src="/kavach-vaani-logo.png" 
            alt="Kavach Vaani Logo" 
            className="w-13 h-13 sm:w-14 sm:h-14 object-contain rounded-2xl bg-white p-1 border border-emerald-100 shadow-sm shrink-0"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                {t.appTitle}
              </h1>
              <span className="text-xs font-extrabold px-3 py-0.5 rounded-full bg-emerald-100 text-[#046A38] border border-emerald-300">
                {selectedLanguage.code === 'kn' ? 'ನಿಮ್ಮ ರಕ್ಷಣೆ, ನಿಮ್ಮ ಧ್ವನಿ' : selectedLanguage.code === 'hi' ? 'आपकी सुरक्षा, आपकी आवाज़' : selectedLanguage.code === 'te' ? 'మీ రక్షణ, మీ స్వరం' : selectedLanguage.code === 'ta' ? 'உங்கள் பாதுகாப்பு, உங்கள் குரல்' : selectedLanguage.code === 'bn' ? 'আপনার সুরক্ষা, আপনার কণ্ঠ' : 'Your Voice. Our Support.'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mt-3 sm:mt-0">
          {/* Track Status Button */}
          <button
            onClick={() => setShowStatusModal(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <Radio className="w-4 h-4 text-[#046A38]" />
            <span>{selectedLanguage.code === 'kn' ? 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ' : selectedLanguage.code === 'hi' ? 'स्थिति जांचें' : selectedLanguage.code === 'te' ? 'స్థితిని ట్రాక్ చేయండి' : selectedLanguage.code === 'ta' ? 'நிலையை சரிபார்க்க' : selectedLanguage.code === 'bn' ? 'স্থিতি যাচাই করুন' : 'Track Status'}</span>
          </button>

          {/* How It Works / Tour Button */}
          <button
            onClick={() => setShowTourModal(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
            title="Step-by-step Interactive Guide"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{t.howItWorks}</span>
          </button>

          {/* Reset Conversation Button */}
          <div className="relative group">
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all shadow-xs cursor-pointer active:scale-95"
              title={t.resetConversation}
              aria-label={t.resetConversation}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <span className="absolute -bottom-8 right-0 whitespace-nowrap bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 shadow-md">
              {selectedLanguage.code === 'kn' ? 'ಮರುಹೊಂದಿಸಿ (Reset / Change)' : selectedLanguage.code === 'hi' ? 'रीसेट करें (Reset)' : selectedLanguage.code === 'te' ? 'రీసెట్ చేయండి (Reset)' : selectedLanguage.code === 'ta' ? 'மீட்டமைக்க (Reset)' : selectedLanguage.code === 'bn' ? 'রিসেট করুন (Reset)' : 'Reset / Start New Session'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Container - Vertical Hierarchy */}
      <main className="w-full max-w-5xl flex flex-col items-center gap-6 px-4 sm:px-6 mt-1">

        {/* 3. Hero Welcome Banner Card - Light Mint Green Background with curved waves */}
        <div className="w-full rounded-3xl bg-gradient-to-b from-[#E8F8F0] via-[#F0FBF5] to-[#E3F6ED] border border-emerald-100 p-8 sm:p-10 text-center relative overflow-hidden shadow-xs flex flex-col items-center">
          {/* Subtle wave accents */}
          <div className="absolute -bottom-8 -left-8 w-64 h-32 bg-emerald-200/40 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-8 -right-8 w-64 h-32 bg-emerald-200/40 rounded-full blur-2xl pointer-events-none" />

          {/* Central Official Logo Emblem */}
          <div className="mb-4 relative">
            <img 
              src="/kavach-vaani-logo.png" 
              alt="Kavach Vaani Official Logo" 
              className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md rounded-2xl bg-white/80 p-2 border border-emerald-200/60"
            />
          </div>

          {/* Pill Badge */}
          <div className="inline-block px-4 py-1 rounded-full bg-emerald-100/90 border border-emerald-300 text-[#046A38] text-[11px] font-black uppercase tracking-wider mb-3">
            {t.tagline}
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {selectedLanguage.code === 'kn' ? 'ಕವಚ ವಾಣಿಗೆ ಸುಸ್ವಾಗತ!' : selectedLanguage.code === 'hi' ? 'कवच वाणी में आपका स्वागत है!' : selectedLanguage.code === 'te' ? 'కవచ్ వాణికి స్వాగతం!' : selectedLanguage.code === 'ta' ? 'கவச் வாணிக்கு நல்வரவு!' : selectedLanguage.code === 'bn' ? 'কবচ বাণীতে আপনাকে স্বাগতম!' : 'Welcome to Kavach Vaani!'}
          </h2>

          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl mx-auto font-medium leading-relaxed">
            {t.supportingText}
          </p>
        </div>

        {/* 4. Five-step Progress Indicator below welcome section */}
        <div className="w-full flex items-center justify-center overflow-x-auto py-2">
          <div className="flex items-center gap-2 sm:gap-4 text-xs font-semibold whitespace-nowrap">
            {/* Step 1 */}
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${stage === 'INTENT' ? 'bg-[#046A38] text-white font-black shadow-xs' : 'bg-slate-100 text-slate-500'}`}>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">1</span>
                <span>{t.steps.speakNeed.replace(/^\d+\.\s*/, '')}</span>
              </span>
              <span className="text-slate-400 font-bold">➔</span>
            </div>

            {/* Step 2 */}
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${stage === 'SCHEME_MATCHED' ? 'bg-[#046A38] text-white font-black shadow-xs' : 'bg-slate-100 text-slate-500'}`}>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">2</span>
                <span>{t.steps.schemeMatch.replace(/^\d+\.\s*/, '')}</span>
              </span>
              <span className="text-slate-400 font-bold">➔</span>
            </div>

            {/* Step 3 */}
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${stage === 'CONSENT' ? 'bg-[#046A38] text-white font-black shadow-xs' : 'bg-slate-100 text-slate-500'}`}>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">3</span>
                <span>{t.steps.consentCheck.replace(/^\d+\.\s*/, '')}</span>
              </span>
              <span className="text-slate-400 font-bold">➔</span>
            </div>

            {/* Step 4 */}
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${(stage === 'INTERVIEW' || stage === 'CONFIRMATION') ? 'bg-[#046A38] text-white font-black shadow-xs' : 'bg-slate-100 text-slate-500'}`}>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">4</span>
                <span>{t.steps.details.replace(/^\d+\.\s*/, '')}</span>
              </span>
              <span className="text-slate-400 font-bold">➔</span>
            </div>

            {/* Step 5 */}
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${stage === 'RIGHTS_CARD' ? 'bg-[#046A38] text-white font-black shadow-xs' : 'bg-slate-100 text-slate-500'}`}>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">5</span>
                <span>{t.steps.rightsCard.replace(/^\d+\.\s*/, '')}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 5 & 6. Language Selection Heading & Cards Arranged Horizontally */}
        <div className="w-full">
          <LanguageSelector
            currentLanguage={selectedLanguage}
            onSelect={handleLanguageChange}
            disabled={isListening || isSpeaking}
            t={t}
          />
        </div>

        {/* 7 & 8. Centered Microphone & Supporting Text */}
        <div className="w-full flex flex-col items-center justify-center py-2">
          <VoiceVisualizer
            isListening={isListening}
            isSpeaking={isSpeaking || playbackState.isPlaying}
            onClick={handleMicToggle}
            statusLabel={statusMessage}
            labels={{
              tapToSpeak: t.voiceEngine.tapAndSpeak,
              listening: t.voiceEngine.listening,
              speaking: t.voiceEngine.speaking
            }}
          />
          <p className="text-xs sm:text-sm text-slate-700 text-center font-semibold mt-3 sm:mt-4 z-10 relative">
            {t.voiceEngine.tapMicToSpeak}
          </p>

          {/* Transcript / speech prompt pill matching reference */}
          <div className="mt-4 w-full max-w-xl py-2 px-5 rounded-full bg-[#EBF7F0] border border-emerald-200/80 flex items-center justify-center gap-2 text-xs shadow-2xs z-10 relative">
            <span className="flex items-center gap-1 text-[#046A38] font-black">
              <span className="flex items-center gap-0.5">
                <span className="w-0.5 h-3 bg-[#046A38] rounded-full"></span>
                <span className="w-0.5 h-4 bg-[#046A38] rounded-full"></span>
                <span className="w-0.5 h-2 bg-[#046A38] rounded-full"></span>
              </span>
              <span>{t.voiceEngine.whatWeHeard}</span>
            </span>
            <span className="text-slate-500 italic truncate font-normal">
              {spokenTranscript ? `"${spokenTranscript}"` : (selectedLanguage.code === 'kn' ? 'ನಿಮ್ಮ ಧ್ವನಿ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ...' : selectedLanguage.code === 'hi' ? 'आपकी आवाज़ यहाँ दिखाई देगी...' : selectedLanguage.code === 'te' ? 'మీ మాటలు ఇక్కడ కనిపిస్తాయి...' : selectedLanguage.code === 'ta' ? 'உங்கள் பேச்சு இங்கே தோன்றும்...' : selectedLanguage.code === 'bn' ? 'আপনার কথা এখানে দেখা যাবে...' : 'Your speech will appear here...')}
            </span>
          </div>
        </div>

        {/* 9 & 10. Quick Example Queries Collapsible Section & Preset Cards (Exact match to Dashboard reference) */}
        {stage === 'INTENT' && (
          <div className="w-full max-w-4xl flex flex-col items-center gap-3">
            {/* Section Toggle Pill */}
            <button
              onClick={() => setExampleQueriesOpen(!exampleQueriesOpen)}
              className="w-full max-w-xl py-2 px-4 rounded-full bg-[#F1F5F9] hover:bg-slate-200/80 border border-slate-200 flex items-center justify-between text-xs font-black text-slate-700 transition-all cursor-pointer shadow-2xs"
            >
              <div className="flex items-center gap-2 w-full justify-center pl-4">
                <span>💡</span>
                <span className="tracking-wide">{t.scenarios.orTestPresets}</span>
              </div>
              {exampleQueriesOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {/* Presets 3-card horizontal grid */}
            {exampleQueriesOpen && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 animate-fade-in">
                {/* 1. Tea Vendor Card */}
                <button
                  onClick={() => handleQuickDemoTrigger('street-vendor')}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-[#FFF8EE] hover:bg-[#FFF2DF] border border-amber-200 text-left transition-all active:scale-95 cursor-pointer shadow-xs group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-lg shrink-0">
                      ☕
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {t.scenarios?.teaVendor ? t.scenarios.teaVendor.split('(')[0].replace(/[🍵\s]+$/, '').trim() : 'Tea Vendor'}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate mt-0.5">
                        {t.scenarios?.teaVendor && t.scenarios.teaVendor.includes('(') ? t.scenarios.teaVendor.split('(')[1].replace(')', '') : 'PM SVANidhi Loan'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* 2. Auto Driver Card */}
                <button
                  onClick={() => handleQuickDemoTrigger('accident')}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-[#EDFDF3] hover:bg-[#E2FAEB] border border-emerald-200 text-left transition-all active:scale-95 cursor-pointer shadow-xs group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-lg shrink-0">
                      🛺
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {t.scenarios?.autoDriver ? t.scenarios.autoDriver.split('(')[0].replace(/[🛺\s]+$/, '').trim() : 'Auto Driver'}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate mt-0.5">
                        {t.scenarios?.autoDriver && t.scenarios.autoDriver.includes('(') ? t.scenarios.autoDriver.split('(')[1].replace(')', '') : 'PM-JAY Coverage'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* 3. Construction Worker Card */}
                <button
                  onClick={() => handleQuickDemoTrigger('construction')}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-[#EEF5FF] hover:bg-[#E1EDFF] border border-blue-200 text-left transition-all active:scale-95 cursor-pointer shadow-xs group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-lg shrink-0">
                      👷
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {t.scenarios?.constructionWorker ? t.scenarios.constructionWorker.split('(')[0].replace(/[🧱\s]+$/, '').trim() : 'Construction Worker'}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate mt-0.5">
                        {t.scenarios?.constructionWorker && t.scenarios.constructionWorker.includes('(') ? t.scenarios.constructionWorker.split('(')[1].replace(')', '') : 'BOCW Welfare, Insurance'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-700 shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 1: Matched Scheme Card */}
        {stage === 'SCHEME_MATCHED' && matchedScheme && (
          <div className="w-full">
            <SchemeCard
              scheme={matchedScheme}
              matchedReason={matchReason}
              langCode={selectedLanguage.code}
              onConfirmApply={promptConsentStage}
              t={t}
            />
          </div>
        )}

        {/* STAGE 2: Explicit Privacy & Consent Gate */}
        {stage === 'CONSENT' && (
          <div className="w-full bg-white border-2 border-emerald-500 rounded-3xl p-6 sm:p-7 shadow-md animate-fade-in">
            <div className="flex items-center gap-2.5 mb-3.5 text-[#046A38]">
              <span className="p-1.5 rounded-xl bg-emerald-100 text-[#046A38]">
                <Lock className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">{t.consent.title}</h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4 font-medium">
              {t.scripts.consentIntro}
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-5 space-y-2.5 text-xs text-slate-700 font-medium">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#046A38] shrink-0" />
                <span>{t.consent.dataMinimization}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#046A38] shrink-0" />
                <span>{t.consent.zeroPersistence}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#046A38] shrink-0" />
                <span>{t.consent.noAutomatedSubmission}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleReset}
                className="w-1/3 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer"
              >
                {t.consent.declineButton}
              </button>
              <button
                onClick={proceedToInterview}
                className="w-2/3 py-3.5 rounded-2xl bg-[#046A38] hover:bg-[#03542c] text-white font-black text-xs shadow-md shadow-emerald-800/20 active:scale-95 transition-all cursor-pointer"
              >
                {t.consent.agreeButton}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: Guided Voice Interview */}
        {(stage === 'INTERVIEW' || stage === 'CONFIRMATION') && matchedScheme && (
          <div className="w-full space-y-4">
            <LiveApplicationCard
              schemeName={matchedScheme.name}
              data={{
                fullName: formData.fullName,
                phone: formData.phone,
                location: formData.location,
                occupation: formData.covStatus ? `${formData.occupation} (${formData.covStatus})` : formData.occupation,
                aadhaar: formData.aadhaarLast4,
                bankAccount: formData.bankAccountLast4,
                upiId: formData.upiId
              }}
              currentStep={interviewStep}
              t={t}
              languageCode={selectedLanguage.code}
              onUpdateField={(fieldKey: string, newValue: string) => {
                setFormData(prev => {
                  const updated = {
                    ...prev,
                    [fieldKey]: newValue
                  };
                  // If all fields are now filled, seamlessly advance to confirmation stage
                  const isAadhaarFilled = fieldKey === 'aadhaarLast4' ? Boolean(newValue) : Boolean(prev.aadhaarLast4);
                  const isBankFilled = fieldKey === 'bankAccountLast4' ? Boolean(newValue) : Boolean(prev.bankAccountLast4);
                  const isNameFilled = fieldKey === 'fullName' ? Boolean(newValue) : Boolean(prev.fullName);
                  const isPhoneFilled = fieldKey === 'phone' ? Boolean(newValue) : Boolean(prev.phone);
                  const isLocFilled = fieldKey === 'location' ? Boolean(newValue) : Boolean(prev.location);
                  const isOccFilled = fieldKey === 'occupation' ? Boolean(newValue) : Boolean(prev.occupation || prev.covStatus);

                  if (isAadhaarFilled && isBankFilled && isNameFilled && isPhoneFilled && isLocFilled && isOccFilled) {
                    setStage('CONFIRMATION');
                    setInterviewStep(5);
                  }
                  return updated;
                });
              }}
              onSetStep={(newStep: number) => setInterviewStep(newStep)}
              onSubmitApplication={finalizeApplication}
            />

            {stage === 'CONFIRMATION' && (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div>
                  <span className="text-xs font-bold text-emerald-900 block">{t.interview.sayHaanToSubmit}</span>
                  <span className="text-[11px] text-slate-600">{t.interview.summaryVerified}</span>
                </div>
                <button
                  onClick={finalizeApplication}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#046A38] hover:bg-[#03542c] text-white font-extrabold text-xs shadow-md shadow-emerald-800/20 active:scale-95 transition-all cursor-pointer"
                >
                  {t.interview.submitDemoButton}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 4: Final Audio Rights Card & Download Centre */}
        {stage === 'RIGHTS_CARD' && (
          <div id="audio-rights-card-section" className="w-full space-y-5 animate-fade-in scroll-mt-6">
            <AudioRightsCard
              scheme={matchedScheme || SCHEMES_DATABASE[0]}
              formData={submissionPayload}
              languageCode={selectedLanguage.code}
              t={t}
              isPlayingNote={isSpeaking}
              onPlayVoiceNote={() => {
                const currentScheme = matchedScheme || SCHEMES_DATABASE[0];
                const audioText = currentScheme.legalRightsAudioText[selectedLanguage.code] || currentScheme.legalRightsAudioText['en'];
                speakResponse(audioText, 'rights_card');
              }}
            />

            {/* Comprehensive Download & Verification Center */}
            <DownloadCenter
              scheme={matchedScheme || SCHEMES_DATABASE[0]}
              formData={submissionPayload}
              t={t}
              languageCode={selectedLanguage.code}
              isPlayingAudio={isSpeaking}
              onPlayAudio={() => {
                const currentScheme = matchedScheme || SCHEMES_DATABASE[0];
                const audioText = currentScheme.legalRightsAudioText[selectedLanguage.code] || currentScheme.legalRightsAudioText['en'];
                speakResponse(audioText, 'rights_card');
              }}
            />
          </div>
        )}
      </main>

      {/* Interactive Step-by-Step Guided Tour */}
      <GuidedTour
        isOpen={showTourModal}
        onClose={() => setShowTourModal(false)}
        t={t}
        languageCode={selectedLanguage.code}
      />

      {/* 24/7 AI Citizen Helpdesk Modal */}
      <AIHelpdeskModal
        isOpen={showHelpdeskModal}
        onClose={() => setShowHelpdeskModal(false)}
        languageCode={selectedLanguage.code}
        t={t}
        onSelectAction={(actionType) => {
          if (actionType === 'loan_help') {
            handleQuickDemoTrigger('street-vendor');
          } else if (actionType === 'eviction_help') {
            const currentScheme = SCHEMES_DATABASE[0];
            setMatchedScheme(currentScheme);
            setStage('RIGHTS_CARD');
            const audioText = currentScheme.legalRightsAudioText[selectedLanguage.code] || currentScheme.legalRightsAudioText['en'];
            speakResponse(audioText, 'rights_card');
          } else if (actionType === 'offline_audio') {
            finalizeApplication();
          } else if (actionType === 'reset_all') {
            handleReset();
          }
        }}
      />

      {/* Street Vendors Statutory Rights Modal */}
      <VendorRightsModal
        isOpen={showRightsModal}
        onClose={() => setShowRightsModal(false)}
        languageCode={selectedLanguage.code}
        t={t}
      />

      {/* How it Works / Instructions Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-soft-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="p-1.5 rounded-xl bg-orange-500/20 text-orange-400">
                <HelpCircle className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-black text-white">{t.modal.howTitle}</h3>
            </div>
            
            <div className="space-y-3 text-xs text-slate-300 font-medium">
              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <strong className="text-orange-400 block mb-1 text-xs font-bold">{t.modal.step1Title}</strong>
                <p className="leading-relaxed">{t.modal.step1Desc}</p>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <strong className="text-orange-400 block mb-1 text-xs font-bold">{t.modal.step2Title}</strong>
                <p className="leading-relaxed">{t.modal.step2Desc}</p>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <strong className="text-orange-400 block mb-1 text-xs font-bold">{t.modal.step3Title}</strong>
                <p className="leading-relaxed">{t.modal.step3Desc}</p>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <strong className="text-orange-400 block mb-1 text-xs font-bold">{t.modal.step4Title}</strong>
                <p className="leading-relaxed">{t.modal.step4Desc}</p>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <strong className="text-orange-400 block mb-1 text-xs font-bold">{t.modal.step5Title}</strong>
                <p className="leading-relaxed">{t.modal.step5Desc}</p>
              </div>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="mt-5 w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-orange-500/20"
            >
              {t.modal.gotItBtn}
            </button>
          </div>
        </div>
      )}

      {/* Optional Track Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full relative">
            <button
              onClick={() => setShowStatusModal(false)}
              className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center hover:bg-slate-800 shadow-md cursor-pointer"
            >
              ✕
            </button>
            <ApplicationTracker
              t={t}
              initialApplicationId={applicationId || 'KV-KN-782914'}
              languageCode={selectedLanguage.code}
            />
          </div>
        </div>
      )}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-soft-lg">
            <div className="flex items-center gap-2.5 mb-3.5">
              <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400">
                <Key className="w-5 h-5" />
              </span>
              <h3 className="text-base font-black text-white">{t.modal.keyTitle}</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed font-medium">
              {t.modal.keyDesc}
            </p>

            <input
              type="password"
              placeholder="AIzaSy... (Leave empty for Zero-Key Mode)"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-orange-500 mb-4 font-mono"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                {t.modal.closeBtn}
              </button>
              <button
                onClick={() => {
                  setKeySaved(true);
                  setTimeout(() => setShowKeyModal(false), 500);
                }}
                className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                {keySaved ? <Check className="w-4 h-4" /> : null}
                <span>{keySaved ? t.modal.savedBtn : t.modal.saveBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
