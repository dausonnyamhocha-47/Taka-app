import React from 'react';
import { WasteReport, Language, TRANSLATIONS, Severity } from '../types';
import { motion } from 'motion/react';
import { Camera, ChevronRight, MapPin, Clock, User as UserIcon, Trash2, CheckCircle } from 'lucide-react';

interface ReportListProps {
  reports: WasteReport[];
  lang: Language;
  onReportClick: (report: WasteReport) => void;
  onDelete?: (id: string) => void;
  onMarkCollected?: (id: string) => void;
  isAdmin?: boolean;
}

export default function ReportList({ reports, lang, onReportClick, onDelete, onMarkCollected, isAdmin }: ReportListProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-3">
      {reports.map(report => (
        <motion.div 
          key={report.id}
          whileTap={{ scale: 0.98 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4 cursor-pointer relative"
          onClick={() => onReportClick(report)}
        >
          <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-slate-300">
            {report.photo ? (
              <img src={report.photo} alt="Waste" className="w-full h-full object-cover" />
            ) : (
              <Camera size={24} />
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex justify-between items-start">
              <h4 className="text-sm font-bold text-slate-800 truncate pr-2">{report.location}</h4>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                {new Date(report.timestamp).toLocaleDateString()}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span className="flex items-center gap-1"><Clock size={10} /> {new Date(report.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              {isAdmin && <span className="flex items-center gap-1"><UserIcon size={10} /> {report.user}</span>}
            </div>

            <p className="text-xs text-slate-500 truncate">{report.description}</p>
            
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-full font-bold text-slate-600">
                {t.types[report.wasteType]}
              </span>
              <SeverityBadge severity={report.severity} lang={lang} small />
              <StatusBadge status={report.status} lang={lang} />
            </div>
          </div>

          <div className="flex flex-col justify-center gap-2">
            <ChevronRight size={18} className="text-slate-300" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function SeverityBadge({ severity, lang, small = false }: { severity: Severity, lang: Language, small?: boolean }) {
  const t = TRANSLATIONS[lang];
  const colors = {
    Chini: 'bg-blue-100 text-blue-700',
    Wastani: 'bg-amber-100 text-amber-700',
    Kubwa: 'bg-red-100 text-red-700',
    Low: 'bg-blue-100 text-blue-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-red-100 text-red-700'
  };

  return (
    <span className={`${small ? 'text-[10px] px-2 py-0.5' : 'text-xs px-3 py-1'} rounded-full font-bold ${colors[severity]}`}>
      {t.severities[severity as keyof typeof t.severities]}
    </span>
  );
}

function StatusBadge({ status, lang }: { status: 'pending' | 'collected', lang: Language }) {
  const t = TRANSLATIONS[lang];
  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${status === 'collected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
      {status === 'collected' ? t.collected : t.pending}
    </span>
  );
}
