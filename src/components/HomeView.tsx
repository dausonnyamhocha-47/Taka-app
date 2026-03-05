import React from 'react';
import { Language, TRANSLATIONS, User } from '../types';
import { motion } from 'motion/react';
import { ShieldCheck, Heart, Droplets, Truck, Award, PlusCircle, LogIn } from 'lucide-react';

interface HomeViewProps {
  lang: Language;
  user: User | null;
  onReportClick: () => void;
  onAuthClick: () => void;
}

export default function HomeView({ lang, user, onReportClick, onAuthClick }: HomeViewProps) {
  const t = TRANSLATIONS[lang];

  const benefits = [
    { icon: <Droplets className="text-blue-500" />, text: t.benefits[0] },
    { icon: <Heart className="text-red-500" />, text: t.benefits[1] },
    { icon: <ShieldCheck className="text-emerald-500" />, text: t.benefits[2] },
    { icon: <Truck className="text-amber-500" />, text: t.benefits[3] },
    { icon: <Award className="text-purple-500" />, text: t.benefits[4] },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-2xl font-display font-bold text-slate-800">{t.welcome}</h2>
        
        <div className="aspect-video rounded-2xl overflow-hidden relative group">
          <img 
            src="https://picsum.photos/seed/dar-es-salaam/800/450" 
            alt="Dar es Salaam" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
            <p className="text-white text-xs font-medium italic">"Mazingira safi, Maisha bora."</p>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <h3 className="font-display font-bold text-slate-700 flex items-center gap-2">
            <Award className="text-emerald-500" size={20} />
            {t.benefitsTitle}
          </h3>
          <ul className="space-y-3">
            {benefits.map((benefit, idx) => (
              <li key={idx} className="flex gap-3 items-start">
                <div className="p-1.5 bg-slate-50 rounded-lg shrink-0">
                  {benefit.icon}
                </div>
                <span className="text-sm text-slate-600 leading-snug">{benefit.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sticky bottom-0 pb-4">
        {user ? (
          user.role !== 'admin' && (
            <button 
              onClick={onReportClick}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              <PlusCircle size={24} />
              {t.reportNow}
            </button>
          )
        ) : (
          <button 
            onClick={onAuthClick}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
          >
            <LogIn size={24} />
            {t.login} / {t.register}
          </button>
        )}
      </div>
    </motion.div>
  );
}
