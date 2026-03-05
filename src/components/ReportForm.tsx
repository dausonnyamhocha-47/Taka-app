import React, { useState, useRef } from 'react';
import { MapPin, Camera, X, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { WasteReport, Language, TRANSLATIONS, WasteType, Severity } from '../types';
import { analyzeWaste } from '../services/geminiService';

interface ReportFormProps {
  lang: Language;
  user: string;
  onSubmit: (data: Omit<WasteReport, 'id' | 'timestamp' | 'status' | 'user'>) => void;
}

export default function ReportForm({ lang, user, onSubmit }: ReportFormProps) {
  const t = TRANSLATIONS[lang];
  const [formData, setFormData] = useState({
    location: '',
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
    wasteType: '' as WasteType,
    description: '',
    severity: '' as Severity,
    photo: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLocating, setIsLocating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!formData.description && !formData.photo) {
      alert(lang === 'sw' ? 'Tafadhali weka maelezo au picha kwanza.' : 'Please provide a description or photo first.');
      return;
    }
    setIsAnalyzing(true);
    const result = await analyzeWaste(formData.description, formData.photo);
    if (result) {
      setFormData(prev => ({
        ...prev,
        wasteType: result.suggestedWasteType as WasteType,
        severity: result.suggestedSeverity as Severity,
        description: prev.description || result.cleanupTip
      }));
      showToast(lang === 'sw' ? 'Uchambuzi umekamilika!' : 'Analysis complete!', 'success');
    }
    setIsAnalyzing(false);
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    // This is a simple alert for now, but App.tsx has a toast system.
    // We could pass showToast as a prop if needed.
    alert(message);
  };

  const handleLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({ 
            ...prev, 
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            location: prev.location || `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`
          }));
          setIsLocating(false);
        },
        (error) => {
          console.error(error);
          setIsLocating(false);
          alert(lang === 'sw' ? 'Hatuwezi kupata mahali pako.' : 'Could not get location.');
        }
      );
    } else {
      setIsLocating(false);
      alert('Geolocation not supported');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.location) newErrors.location = t.errorLocation;
    if (!formData.wasteType) newErrors.wasteType = t.errorType;
    if (!formData.description) newErrors.description = t.errorDesc;
    if (!formData.severity) newErrors.severity = t.errorSeverity;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData as any);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.location}</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input 
              type="text" 
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder={lang === 'sw' ? "Mtaa, Kata..." : "Street, Ward..."}
              className={`w-full p-3 pl-10 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${
                errors.location ? 'border-red-300 bg-red-50' : 'border-slate-200'
              }`}
            />
            <MapPin size={16} className="absolute left-3 top-3.5 text-slate-400" />
          </div>
          <button 
            type="button"
            onClick={handleLocation}
            disabled={isLocating}
            className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 active:scale-95 transition-transform disabled:opacity-50"
          >
            {isLocating ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-emerald-600 border-t-transparent" /> : <MapPin size={20} />}
          </button>
        </div>
        {errors.location && <p className="text-[10px] font-bold text-red-500 px-1">{errors.location}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.wasteType}</label>
          <select 
            value={formData.wasteType}
            onChange={(e) => setFormData(prev => ({ ...prev, wasteType: e.target.value as WasteType }))}
            className={`w-full p-3 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${
              errors.wasteType ? 'border-red-300 bg-red-50' : 'border-slate-200'
            }`}
          >
            <option value="">{lang === 'sw' ? 'Chagua...' : 'Select...'}</option>
            <option value="Plastic">{t.types.Plastic}</option>
            <option value="Organic">{t.types.Organic}</option>
            <option value="Metal">{t.types.Metal}</option>
            <option value="Mixed">{t.types.Mixed}</option>
            <option value="Other">{t.types.Other}</option>
          </select>
          {errors.wasteType && <p className="text-[10px] font-bold text-red-500 px-1">{errors.wasteType}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.severity}</label>
          <select 
            value={formData.severity}
            onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value as Severity }))}
            className={`w-full p-3 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${
              errors.severity ? 'border-red-300 bg-red-50' : 'border-slate-200'
            }`}
          >
            <option value="">{lang === 'sw' ? 'Chagua...' : 'Select...'}</option>
            <option value="Chini">{t.severities.Chini}</option>
            <option value="Wastani">{t.severities.Wastani}</option>
            <option value="Kubwa">{t.severities.Kubwa}</option>
          </select>
          {errors.severity && <p className="text-[10px] font-bold text-red-500 px-1">{errors.severity}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.description}</label>
        <div className="relative">
          <textarea 
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            placeholder={lang === 'sw' ? "Elezea hali ilivyo..." : "Describe the situation..."}
            className={`w-full p-3 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${
              errors.description ? 'border-red-300 bg-red-50' : 'border-slate-200'
            }`}
          />
          <button 
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="absolute bottom-3 right-3 p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors disabled:opacity-50 flex items-center gap-1 text-[10px] font-bold"
          >
            {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {lang === 'sw' ? 'Chambua' : 'Analyze'}
          </button>
        </div>
        {errors.description && <p className="text-[10px] font-bold text-red-500 px-1">{errors.description}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.photo}</label>
        <div className="flex gap-3 items-center">
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-emerald-300 hover:text-emerald-500 transition-all"
          >
            {formData.photo ? (
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs">
                <CheckCircle2 size={16} />
                {lang === 'sw' ? 'Picha Imechaguliwa' : 'Photo Selected'}
              </div>
            ) : (
              <>
                <Camera size={20} />
                <span className="text-xs font-bold">{lang === 'sw' ? 'Piga/Chagua Picha' : 'Take/Pick Photo'}</span>
              </>
            )}
          </button>
          {formData.photo && (
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 relative">
              <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
              <button 
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, photo: '' }))}
                className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          capture="environment" 
          className="hidden" 
        />
      </div>

      <button 
        type="submit"
        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 active:scale-95 transition-transform mt-4"
      >
        {t.submit}
      </button>
    </form>
  );
}
