import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  User, 
  Phone, 
  MapPin, 
  CreditCard, 
  Building, 
  Edit3, 
  Check, 
  AlertCircle,
  HelpCircle,
  X
} from 'lucide-react';
import { LocaleTranslations } from '../locales';

interface LiveApplicationCardProps {
  schemeName: string;
  data: {
    fullName: string;
    phone: string;
    location: string;
    occupation: string;
    aadhaar: string;
    bankAccount: string;
    upiId: string;
  };
  currentStep: number;
  t: LocaleTranslations;
  languageCode?: string;
  onUpdateField?: (fieldKey: string, newValue: string) => void;
  onSetStep?: (step: number) => void;
  onSubmitApplication?: () => void;
}

export const LiveApplicationCard: React.FC<LiveApplicationCardProps> = ({
  schemeName,
  data,
  currentStep,
  t,
  languageCode = 'en',
  onUpdateField,
  onSetStep,
  onSubmitApplication
}) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const steps = [
    { 
      label: t.interview.fields.fullName, 
      value: data.fullName, 
      icon: User, 
      key: 'fullName',
      placeholder: 'e.g. Ramesh Kumar',
      helpText: 'Applicant official name',
      isMandatory4Dig: false
    },
    { 
      label: t.interview.fields.phone, 
      value: data.phone, 
      icon: Phone, 
      key: 'phone',
      placeholder: 'e.g. 9876543210',
      helpText: '10-digit mobile number linked to Aadhaar',
      isMandatory4Dig: false
    },
    { 
      label: t.interview.fields.location, 
      value: data.location, 
      icon: MapPin, 
      key: 'location',
      placeholder: 'e.g. Bengaluru, Karnataka',
      helpText: 'Vending town, ward or municipality',
      isMandatory4Dig: false
    },
    { 
      label: t.interview.fields.covStatus, 
      value: data.occupation, 
      icon: Building, 
      key: 'occupation',
      placeholder: 'e.g. Tea Stall / Hawker (CoV Available)',
      helpText: 'Type of trade & Town Vending Committee status',
      isMandatory4Dig: false
    },
    { 
      label: t.interview.fields.aadhaarLast4, 
      value: data.aadhaar ? (data.aadhaar.length === 4 ? `XXXX-XXXX-${data.aadhaar}` : data.aadhaar) : '', 
      icon: ShieldCheck, 
      key: 'aadhaarLast4',
      rawVal: data.aadhaar,
      placeholder: 'e.g. 4589',
      helpText: 'Mandatory last 4 digits of Aadhaar (Privacy-safe DPOP)',
      isMandatory4Dig: true
    },
    { 
      label: t.interview.fields.bankAccountLast4, 
      value: data.bankAccount ? (data.bankAccount.length === 4 ? `A/C ending in ${data.bankAccount}` : data.bankAccount) : (data.upiId || ''), 
      icon: CreditCard, 
      key: 'bankAccountLast4',
      rawVal: data.bankAccount || data.upiId,
      placeholder: 'e.g. 1234 or yourname@upi',
      helpText: 'Mandatory last 4 digits of bank account or UPI ID for direct 7% subsidy DBT',
      isMandatory4Dig: true
    },
  ];

  // Calculate filled count dynamically so Step counter reflects reality
  const filledStepsCount = steps.filter(s => Boolean(s.value)).length;
  const effectiveStepNumber = Math.max(currentStep + 1, filledStepsCount);
  const allFieldsFilled = steps.every(s => Boolean(s.value));

  const handleStartEdit = (key: string, currentVal: string) => {
    setEditingKey(key);
    // strip masking for edit
    const digitsOnly = currentVal.replace(/\D/g, '');
    if ((key === 'aadhaarLast4' || key === 'bankAccountLast4') && digitsOnly.length >= 4) {
      setEditValue(digitsOnly.slice(-4));
    } else {
      setEditValue(currentVal || '');
    }
    setValidationError('');
  };

  const handleSaveEdit = (key: string) => {
    let clean = editValue.trim();

    // Mandatory 4 digits validation for Aadhaar and Bank
    if (key === 'aadhaarLast4') {
      const digits = clean.replace(/\D/g, '');
      if (digits.length !== 4) {
        setValidationError(
          languageCode === 'kn' ? 'ದಯವಿಟ್ಟು ನಿಖರವಾಗಿ 4 ಅಂಕೆಗಳನ್ನು ನಮೂದಿಸಿ (ಉದಾ: 4589)' :
          languageCode === 'hi' ? 'कृपया आधार के अंतिम 4 अंक दर्ज करें (उदा. 4589)' :
          languageCode === 'te' ? 'దయచేసి ఆధార్ యొక్క చివరి 4 అంకెలను నమోదు చేయండి (ఉదా: 4589)' :
          languageCode === 'ta' ? 'தயவுசெய்து ஆதார் கடைசி 4 இலக்கங்களை உள்ளிடவும் (எ.கா: 4589)' :
          languageCode === 'bn' ? 'অনুগ্রহ করে আধার শেষ ৪টি সংখ্যা দিন (যেমন: 4589)' :
          'Mandatory: Please enter exactly 4 digits of Aadhaar (e.g. 4589)'
        );
        return;
      }
      clean = digits;
    } else if (key === 'bankAccountLast4') {
      const digits = clean.replace(/\D/g, '');
      if (!clean.includes('@') && digits.length !== 4) {
        setValidationError(
          languageCode === 'kn' ? 'ದಯವಿಟ್ಟು ಬ್ಯಾಂಕ್ ಖಾತೆಯ ಕೊನೆಯ 4 ಅಂಕೆಗಳನ್ನು ನಮೂದಿಸಿ (ಉದಾ: 1234) ಅಥವಾ UPI ಐಡಿ' :
          languageCode === 'hi' ? 'कृपया बैंक खाते के अंतिम 4 अंक (उदा. 1234) या UPI आईडी दर्ज करें' :
          languageCode === 'te' ? 'దయచేసి బ్యాంక్ ఖాతా చివరి 4 అంకెలు (ఉదా: 1234) లేదా UPI ఐడీ నమోదు చేయండి' :
          languageCode === 'ta' ? 'வங்கி கணக்கின் கடைசி 4 இலக்கங்கள் (எ.கா: 1234) அல்லது UPI ஐ உள்ளிடவும்' :
          languageCode === 'bn' ? 'অনুগ্রহ করে ব্যাংক অ্যাকাউন্টের শেষ ৪টি সংখ্যা (যেমন: 1234) বা UPI আইডি দিন' :
          'Mandatory: Enter last 4 digits of bank account (e.g. 1234) or a valid UPI ID'
        );
        return;
      }
      if (!clean.includes('@')) {
        clean = digits;
      }
    } else if (!clean) {
      setValidationError('Field cannot be empty');
      return;
    }

    if (onUpdateField) {
      onUpdateField(key, clean);
    }
    setEditingKey(null);
    setEditValue('');
    setValidationError('');
  };

  const handleCancelEdit = () => {
    setEditingKey(null);
    setEditValue('');
    setValidationError('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm relative">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
            {t.interview.formTitle}
          </span>
          <h4 className="text-base sm:text-lg font-black text-slate-900 mt-1">{schemeName}</h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500 hidden sm:inline-block font-medium">
            (Tap pencil ✏️ to fix spelling anytime)
          </span>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-[11px] font-extrabold text-emerald-800 shadow-xs">
            <Clock className="w-3.5 h-3.5 animate-spin text-emerald-600" />
            <span>{t.interview.stepCounter(Math.min(effectiveStepNumber, 6), 6)}</span>
          </div>
        </div>
      </div>

      {/* Field Items */}
      <div className="space-y-3">
        {steps.map((s, idx) => {
          const isFilled = Boolean(s.value);
          const isCurrent = idx === currentStep;
          const isEditing = editingKey === s.key;
          const Icon = s.icon;

          return (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl transition-all duration-200 border ${
                isEditing
                  ? 'bg-amber-50/90 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/20'
                  : isCurrent
                  ? 'bg-emerald-50/80 border-2 border-emerald-600 shadow-sm ring-2 ring-emerald-500/20'
                  : isFilled
                  ? 'bg-slate-50/90 border-slate-200 text-slate-900 hover:border-slate-300'
                  : 'bg-white border-slate-100 text-slate-400'
              }`}
            >
              {isEditing ? (
                /* Inline Manual Edit View */
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                      <span>Edit {s.label}</span>
                      {s.isMandatory4Dig && (
                        <span className="text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full border border-red-200">
                          Mandatory 4 Digits
                        </span>
                      )}
                    </span>
                    <button
                      onClick={handleCancelEdit}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type={s.isMandatory4Dig ? "text" : "text"}
                      maxLength={s.isMandatory4Dig ? (s.key === 'aadhaarLast4' ? 4 : 30) : 50}
                      value={editValue}
                      onChange={(e) => {
                        setEditValue(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      placeholder={s.placeholder}
                      className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#046A38] focus:ring-1 focus:ring-[#046A38]"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveEdit(s.key)}
                      className="px-3.5 py-2 rounded-xl bg-[#046A38] hover:bg-[#03542c] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>

                  {validationError && (
                    <div className="flex items-center gap-1 text-[11px] text-red-600 font-semibold mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-500 font-medium">
                    {s.helpText}
                  </p>
                </div>
              ) : (
                /* Normal Display View with Edit Pencil */
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                        isCurrent
                          ? 'bg-emerald-700 text-white font-black'
                          : isFilled
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">{s.label}</span>
                        {s.isMandatory4Dig && (
                          <span className="text-[9px] font-extrabold text-amber-800 bg-amber-100/90 px-1.5 py-0.2 rounded border border-amber-300">
                            Required 4 Digits
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 tracking-tight truncate mt-0.5">
                        {s.value || (
                          isCurrent ? (
                            <span className="text-emerald-700 text-xs italic font-semibold animate-pulse">
                              {t.interview.awaitingVoice}
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs font-normal">Not entered yet</span>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Manual Edit Button */}
                    <button
                      onClick={() => handleStartEdit(s.key, (s as any).rawVal || s.value)}
                      title="Edit or correct manually"
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    {isFilled ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      </div>
                    ) : isCurrent ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping mr-1" />
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mandatory note banner & Direct Submit CTA if all fields are populated */}
      <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium text-[11px]">
            Privacy Shield: Only the last 4 digits are gathered under DPDP 2023 principles.
          </span>
        </div>

        {allFieldsFilled && onSubmitApplication && (
          <button
            onClick={onSubmitApplication}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#046A38] hover:bg-[#03542c] text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-800/20 active:scale-95 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>
              {languageCode === 'kn' ? 'ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಿ (Submit Form)' :
               languageCode === 'hi' ? 'आवेदन जमा करें (Submit Form)' :
               languageCode === 'te' ? 'దరఖాస్తును సమర్పించండి (Submit Form)' :
               languageCode === 'ta' ? 'விண்ணப்பத்தை சமர்ப்பிக்கவும் (Submit Form)' :
               languageCode === 'bn' ? 'আবেদন জমা দিন (Submit Form)' :
               'Submit Application Form'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
