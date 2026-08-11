import React from 'react';
import {
  FileText,
  User,
  Activity,
  Clock,
  Gauge,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { HealthReport as HealthReportType } from '../types/conversation';

interface HealthReportProps {
  report: HealthReportType;
  onStartNew: () => void;
}

export const HealthReport: React.FC<HealthReportProps> = ({ report, onStartNew }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Top Banner Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none text-teal-400">
          <FileText className="w-48 h-48" />
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-[11px] font-bold uppercase tracking-wider">
                Clinical Intake Summary
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">AI Health Screening Report</h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Session ID: {report.sessionId} | Generated: {new Date(report.generatedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-teal-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <Printer className="w-4 h-4" />
              <span>PRINT REPORT / SAVE PDF</span>
            </button>
            <button
              onClick={onStartNew}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Screening</span>
            </button>
          </div>
        </div>

        {/* Patient Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-6">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <User className="w-4 h-4 text-teal-400" />
              <span>Patient Name</span>
            </div>
            <p className="text-base font-bold text-white capitalize">{report.patientName}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <Activity className="w-4 h-4 text-teal-400" />
              <span>Primary Concern</span>
            </div>
            <p className="text-base font-bold text-teal-300 capitalize">{report.mainConcern}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <Clock className="w-4 h-4 text-teal-400" />
              <span>Duration</span>
            </div>
            <p className="text-base font-bold text-white">{report.duration}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <Gauge className="w-4 h-4 text-teal-400" />
              <span>Severity Rating</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-sm font-bold">
              {report.severity}
            </span>
          </div>
        </div>

        {/* Symptoms Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          {/* Key Reported Symptoms */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Key Reported Symptoms
            </h3>
            {report.keySymptoms.length > 0 ? (
              <ul className="space-y-2">
                {report.keySymptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 italic">No explicit symptoms listed.</p>
            )}
          </div>

          {/* Related Symptoms */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Related Symptoms & Notes
            </h3>
            {report.relatedSymptoms.length > 0 ? (
              <ul className="space-y-2">
                {report.relatedSymptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 italic">No additional related symptoms noted.</p>
            )}
          </div>
        </div>

        {/* Clinical Intake Note & Follow-up */}
        <div className="p-5 rounded-xl bg-teal-950/30 border border-teal-800/40 my-6">
          <h3 className="text-xs font-bold text-teal-300 uppercase tracking-wider mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            Follow-up & Intake Assessment
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed font-normal">
            {report.followUpNotes}
          </p>
        </div>

        {/* Information Collected vs Missing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          {/* Collected Information */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Information Collected ({report.informationCollected.length})
            </h3>
            <ul className="space-y-1.5">
              {report.informationCollected.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Missing Information */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Missing Information ({report.missingInformation.length})
            </h3>
            {report.missingInformation.length > 0 ? (
              <ul className="space-y-1.5">
                {report.missingInformation.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-400">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-400 font-medium">All standard intake items completed!</p>
            )}
          </div>
        </div>

        {/* Bottom Actions Footer */}
        <div className="my-6 p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="text-xs text-slate-400">
            Click below to generate a printable or PDF version of this intake summary report.
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-teal-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <Printer className="w-4 h-4" />
              <span>PRINT / SAVE REPORT PDF</span>
            </button>
            <button
              onClick={onStartNew}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>START NEW SCREENING</span>
            </button>
          </div>
        </div>

        {/* Disclaimer Footer */}
        <div className="pt-6 border-t border-slate-800 flex items-start gap-3 text-slate-400">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed italic">
            <strong>Medical Disclaimer:</strong> {report.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
};
