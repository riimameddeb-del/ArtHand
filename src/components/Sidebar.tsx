import React, { useState } from 'react';
import { Filter as FilterIcon, X, Check } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DisabilityType } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface FilterState {
  disability: DisabilityType[];
  styles: string[];
  techniques: string[];
  priceRange: [number, number];
}

export const Sidebar: React.FC<{ filters: FilterState, setFilters: React.Dispatch<React.SetStateAction<FilterState>> }> = ({ filters, setFilters }) => {
  const { settings, announce } = useAccessibility();
  
  const toggleDisability = (type: DisabilityType) => {
    setFilters(prev => ({
      ...prev,
      disability: prev.disability.includes(type) 
        ? prev.disability.filter(t => t !== type)
        : [...prev.disability, type]
    }));
    announce(`Filtre ${type} ${filters.disability.includes(type) ? 'désactivé' : 'activé'}`);
  };

  const toggleStyle = (style: string) => {
    setFilters(prev => ({
      ...prev,
      styles: prev.styles.includes(style)
        ? prev.styles.filter(s => s !== style)
        : [...prev.styles, style]
    }));
    announce(`Filtre style ${style} ${filters.styles.includes(style) ? 'désactivé' : 'activé'}`);
  };

  const disabilityOptions: { id: DisabilityType, label: string }[] = [
    { id: 'sourd', label: 'Artistes Sourds' },
    { id: 'aveugle', label: 'Artistes Aveugles' },
    { id: 'moteur', label: 'Handicap Moteur' },
    { id: 'cognitif', label: 'Handicap Cognitif' }
  ];

  const styleOptions = ['Abstrait', 'Figuratif', 'Moderne', 'Sculpture', 'Photographie'];

  return (
    <aside className={`w-full lg:w-72 p-10 h-fit sticky top-24 bubble-card transition-all duration-500 ${
      settings.highContrast ? 'border-white bg-black' : ''
    }`}>
      <div className="flex items-center gap-3 mb-10">
        <FilterIcon size={24} className="text-kofi-blue" />
        <h2 className="font-black text-2xl uppercase tracking-tighter serif text-kofi-blue">Filtrer</h2>
      </div>

      <div className="space-y-12">
        <section>
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-berry-pink mb-6">Artistes</h3>
          <div className="space-y-3">
            {disabilityOptions.map(opt => (
              <button
                key={opt.id}
                onClick={() => toggleDisability(opt.id)}
                onMouseEnter={() => announce(`Bouton pour filtrer les ${opt.label}`)}
                className={`w-full flex items-center justify-between px-6 py-4 rounded-[28px] transition-all duration-300 ${
                  filters.disability.includes(opt.id.toLowerCase())
                    ? (settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-lg shadow-kofi-blue/20')
                    : (settings.highContrast ? 'border-2 border-white/30 hover:border-white' : 'bg-mint-bg/50 border-2 border-white hover:border-kofi-blue/30 text-stone-600')
                }`}
              >
                <span className="text-sm font-bold">{opt.label}</span>
                {filters.disability.includes(opt.id.toLowerCase()) && <Check size={18} />}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-berry-pink mb-6">Styles</h3>
          <div className="flex flex-wrap gap-2.5">
            {styleOptions.map(style => (
              <button
                key={style}
                onClick={() => toggleStyle(style)}
                onMouseEnter={() => announce(`Bouton pour filtrer le style ${style}`)}
                className={`px-5 py-3 rounded-2xl text-xs font-black transition-all duration-300 ${
                  filters.styles.includes(style)
                    ? (settings.highContrast ? 'bg-white text-black' : 'bg-sunny-yellow text-stone-900 shadow-lg shadow-sunny-yellow/20')
                    : (settings.highContrast ? 'border-2 border-white/30' : 'bg-mint-bg/50 border-2 border-white text-stone-600 hover:border-sunny-yellow/30')
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-berry-pink mb-6">Budget Max</h3>
          <input 
            type="range" 
            aria-label="Budget maximum en euros"
            min="0" 
            max="5000" 
            step="100"
            className="w-full h-3 bg-mint-bg rounded-lg appearance-none cursor-pointer accent-kofi-blue"
            value={filters.priceRange[1]}
            onChange={(e) => setFilters(prev => ({ ...prev, priceRange: [0, parseInt(e.target.value)] }))}
          />
          <div className="flex justify-between mt-4 font-black text-sm text-kofi-blue">
            <span>0€</span>
            <span className="bg-white px-3 py-1 rounded-xl shadow-inner border border-stone-100">{filters.priceRange[1]}€</span>
          </div>
        </section>
      </div>

      <button 
        onClick={() => setFilters({ disability: [], styles: [], techniques: [], priceRange: [0, 5000] })}
        className="w-full mt-12 py-4 rounded-3xl bg-mint-bg/50 text-stone-500 text-xs font-black uppercase tracking-widest hover:bg-berry-pink/10 hover:text-berry-pink transition-all duration-300"
      >
        Réinitialiser tout
      </button>
    </aside>
  );
};
