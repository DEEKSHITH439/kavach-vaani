import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, AlertCircle, FileText, Download, Building2, UserCheck, Shield } from 'lucide-react';
import { generateApplicationPDF } from '../lib/documentGenerator';
import { LocaleTranslations } from '../locales';
import { SCHEMES_DATABASE } from '../lib/schemeRules';

interface ApplicationTrackerProps {
  t: LocaleTranslations;
  initialApplicationId?: string;
  languageCode: string;
}

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  t,
  initialApplicationId = 'KV-DEMO-782914',
  languageCode
}) => {
  const [searchQuery, setSearchQuery] = useState(initialApplicationId);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'portal_info'>('status');

  // Realistic mock tracking data for hackathon demo
  const sampleStatusData = {
    applicationId: searchQuery || initialApplicationId,
    schemeName: 'PM SVANidhi (Urban Street Vendors)',
    applicantName: 'Ramesh Kumar',
    submissionDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    currentStatus: 'UNDER_ULB_VERIFICATION',
    ulbName: 'Bruhat Bengaluru Mahanagara Palike (BBMP) - Ward 142',
    steps: [
      {
        id: 1,
        title: 'Application Received via Kavach Vaani Assisted Voice',
        status: 'COMPLETED',
        date: 'Today, Just Now',
        desc: 'Zero-key digital simulation packet registered in municipality intake queue.'
      },
      {
        id: 2,
        title: 'Certificate of Vending (CoV) / LoR Verification',
        status: 'IN_PROGRESS',
        date: 'In Progress (SLA: 48 Hours)',
        desc: 'Town Vending Committee (TVC) checking survey register.'
      },
      {
        id: 3,
        title: 'Lending Bank Allocation (SBI / Canara / PNB)',
        status: 'PENDING',
        date: 'Next Stage',
        desc: 'Direct collateral-free credit sanction of ₹15,000 for 1st tranche.'
      },
      {
        id: 4,
        title: 'Direct Benefit Transfer (DBT) to Bank Account',
        status: 'PENDING',
        date: 'Final Stage',
        desc: '7% p.a. interest subsidy credited quarterly on timely digital repayments.'
      }
    ]
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
    }, 400);
  };

  const handleDownloadSlip = () => {
    const svanidhiScheme = SCHEMES_DATABASE[0];
    generateApplicationPDF({
      scheme: svanidhiScheme,
      fullName: 'Ramesh Kumar',
      phone: '9876543210',
      aadhaarLast4: '4589',
      location: 'Bengaluru, Karnataka',
      occupation: 'Street Vendor (Tea Stall)',
      bankAccountLast4: '1234',
      upiId: 'ramesh@upi',
      appliedDate: new Date().toLocaleDateString('en-IN'),
      applicationId: searchQuery || initialApplicationId,
      isSimulation: true,
      languageCode: languageCode
    }, 'application_summary');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-[#046A38] border border-emerald-200">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm sm:text-base text-slate-900">Live Application Tracker & Portal Status</h3>
            <p className="text-[11px] text-slate-500">Track your municipal verification & lending bank status</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => setActiveTab('status')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'status' ? 'bg-[#046A38] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Track Status
          </button>
          <button
            onClick={() => setActiveTab('portal_info')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'portal_info' ? 'bg-[#046A38] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Govt Portals
          </button>
        </div>
      </div>

      {activeTab === 'status' ? (
        <div>
          {/* Tracking Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Application ID (e.g., KV-KN-123456)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#046A38] focus:ring-1 focus:ring-[#046A38]"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="px-4 py-2.5 bg-[#046A38] hover:bg-[#03542c] rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isSearching ? 'Checking...' : 'Check'}</span>
            </button>
          </form>

          {/* Status Result Card */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Application ID</span>
                <span className="font-mono font-black text-sm text-[#046A38]">#{sampleStatusData.applicationId}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Assigned Authority</span>
                <span className="text-xs font-semibold text-slate-700">{sampleStatusData.ulbName}</span>
              </div>
            </div>

            {/* Stepper Timeline */}
            <div className="space-y-3">
              {sampleStatusData.steps.map((step, idx) => (
                <div key={step.id} className="flex items-start gap-3">
                  <div className="pt-0.5">
                    {step.status === 'COMPLETED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : step.status === 'IN_PROGRESS' ? (
                      <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 bg-white flex items-center justify-center text-[9px] text-slate-500 font-bold">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${step.status === 'COMPLETED' ? 'text-emerald-700' : step.status === 'IN_PROGRESS' ? 'text-amber-700' : 'text-slate-600'}`}>
                        {step.title}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{step.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Download Application Slip CTA */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600 flex items-center gap-1.5 font-medium">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                <span>Legally-compliant simulation receipt</span>
              </span>
              <button
                onClick={handleDownloadSlip}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs text-slate-800 font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-[#046A38]" />
                <span>Download Applied Form Slip</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Official Portal Directory */
        <div className="space-y-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">PM SVANidhi Portal (MoHUA)</span>
              <a
                href="https://pmsvanidhi.mohua.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-blue-600 font-bold underline hover:text-blue-800"
              >
                pmsvanidhi.mohua.gov.in ↗
              </a>
            </div>
            <p className="text-[11px] text-slate-600">
              Check loan sanction status, track town vending committee survey entry, and verify 7% interest subsidy DBT credit.
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">PM-JAY Ayushman Bharat (NHA)</span>
              <a
                href="https://beneficiary.nha.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-blue-600 font-bold underline hover:text-blue-800"
              >
                beneficiary.nha.gov.in ↗
              </a>
            </div>
            <p className="text-[11px] text-slate-600">
              Download your Ayushman Golden Card and search empanelled hospitals for cashless secondary & tertiary hospital treatment up to ₹5 Lakhs.
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">National e-Shram Portal</span>
              <a
                href="https://eshram.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-blue-600 font-bold underline hover:text-blue-800"
              >
                eshram.gov.in ↗
              </a>
            </div>
            <p className="text-[11px] text-slate-600">
              National database of unorganized workers offering universal 12-digit UAN and direct link to social security pensions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
