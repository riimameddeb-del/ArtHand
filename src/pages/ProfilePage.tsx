import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { useAccessibility } from '../context/AccessibilityContext';
import { DisabilityType } from '../types';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Check, LogOut, Heart, Sliders, Volume2, Maximize, Palette, BellRing } from 'lucide-react';

export const ProfilePage = () => {
  const { settings, setDisabilityMode, updateSettings, announce, setVocalGuidance, visualAlert } = useAccessibility();
  const { user, logout, updateProfile } = useAuth();
  const [profile, setProfile] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    bio: ''
  });
  const [pushEnabled, setPushEnabled] = useState(false);

  const handlePushToggle = () => {
    if (!pushEnabled) {
      announce("Activation des notifications push... Veuillez autoriser les notifications dans votre navigateur.");
      // In a real app we would call Firebase Messaging
      setTimeout(() => {
        setPushEnabled(true);
        visualAlert('success', "Notifications push activées ! Vous recevrez des alertes pour vos commandes.");
      }, 1500);
    } else {
      setPushEnabled(false);
      visualAlert('info', "Notifications push désactivées.");
    }
  };

  const disabilityOptions: { id: DisabilityType, label: string, desc: string }[] = [
    { id: 'none', label: 'Standard', desc: 'Interface classique, sans aide activée' },
    { id: 'sourd', label: 'Sourd', desc: 'Alertes visuelles & vibrations, aucun son' },
    { id: 'aveugle', label: 'Aveugle', desc: 'Assistant vocal & contraste élevé' },
    { id: 'moteur', label: 'Moteur', desc: 'Grands boutons & cibles' },
    { id: 'cognitif', label: 'Cognitif', desc: 'Interface simplifiée & guide' }
  ];

  return (
    <div className={`min-h-screen ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-20">
        <header className="flex items-center gap-8 mb-16">
          <div className="w-32 h-32 rounded-[48px] bg-berry-pink flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-berry-pink/30 border-8 border-white">
            {profile.displayName[0]}
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tighter text-kofi-blue uppercase leading-none mb-2">{profile.displayName}</h1>
            <p className="text-stone-500 font-bold uppercase tracking-[0.2em] text-[10px] flex items-center gap-2">
              <Shield size={12} className="text-sunny-yellow" />
              Compte {user?.role === 'artist' ? 'Artiste' : 'Acheteur'}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-12">
            <section className={`p-10 bubble-card ${settings.highContrast ? 'border-white bg-black' : ''}`}>
              <h3 className="text-2xl font-black mb-8 serif text-kofi-blue flex items-center gap-3">
                <User size={24} className="text-sunny-yellow" />
                Informations Personnelles
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-500 mb-2 ml-2">Nom complet</label>
                  <div className="relative">
                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                    <input 
                      type="text" 
                      value={profile.displayName}
                      onChange={(e) => setProfile({...profile, displayName: e.target.value})}
                      aria-label="Nom complet"
                      className="w-full pl-16 pr-6 py-4 rounded-3xl bg-mint-bg/50 border-2 border-white focus:bg-white focus:shadow-xl transition-all font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-stone-500 mb-2 ml-2">Email</label>
                  <div className="relative opacity-60">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                    <input 
                      type="email" 
                      value={profile.email}
                      disabled
                      aria-label="Email (non modifiable)"
                      className="w-full pl-16 pr-6 py-4 rounded-3xl bg-mint-bg/50 border-2 border-white font-bold cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <button 
                    onClick={() => {
                      updateProfile({ displayName: profile.displayName });
                      visualAlert('success', "Profil mis à jour avec succès !");
                      announce("Votre profil a été enregistré.");
                    }}
                    className="bg-kofi-blue text-white px-10 py-4 rounded-3xl font-black uppercase text-xs shadow-lg hover:scale-105 transition-all"
                  >
                    Enregistrer les modifications
                  </button>
                </div>
              </div>
            </section>

            <section className={`p-10 bubble-card ${settings.highContrast ? 'border-white bg-black' : ''}`}>
              <h3 className="text-2xl font-black mb-8 serif text-kofi-blue flex items-center gap-3">
                <Heart size={24} className="text-berry-pink" />
                Profil d'accessibilité
              </h3>
              <p className="text-sm text-stone-500 -mt-4 mb-8">Choisissez « Standard » si vous n'avez besoin d'aucune adaptation.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {disabilityOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setDisabilityMode(opt.id);
                      updateProfile({ disabilityType: opt.id });
                      announce(`Profil mis à jour : Mode ${opt.label} activé.`);
                    }}
                    className={`p-6 rounded-[32px] text-left border-4 transition-all duration-500 overflow-hidden relative group
                      ${settings.disabilityType === opt.id 
                        ? 'bg-kofi-blue text-white border-kofi-blue shadow-xl shadow-kofi-blue/30' 
                        : 'bg-white border-white hover:border-mint-bg text-stone-600 shadow-sm'}
                    `}
                  >
                    <div className="font-black uppercase tracking-widest text-xs mb-1">{opt.label}</div>
                    <div className={`text-[10px] font-medium opacity-60 ${settings.disabilityType === opt.id ? 'text-white' : 'text-stone-500'}`}>
                      {opt.desc}
                    </div>
                    {settings.disabilityType === opt.id && (
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/20 p-2 rounded-full">
                        <Check size={16} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            <div className={`p-6 bubble-card ${settings.highContrast ? 'border-white bg-black' : ''}`}>
              <h4 className="font-black text-xs uppercase tracking-[0.2em] text-stone-500 mb-8 flex items-center gap-2">
                <Sliders size={14} />
                Accessibilité
              </h4>
              <div className="space-y-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Volume2 size={24} className={settings.vocalGuidance ? 'text-berry-pink' : 'text-stone-300'} />
                      <span className="text-sm font-black uppercase tracking-tighter leading-tight">Assistant vocal : {settings.vocalGuidance ? 'activé' : 'désactivé'}</span>
                    </div>
                  </div>
                  
                  <button
                    onMouseEnter={() => announce(settings.vocalGuidance ? "L'assistant vocal est activé. Cliquez pour désactiver." : "L'assistant vocal est désactivé. Cliquez pour activer.")}
                    onClick={() => setVocalGuidance(!settings.vocalGuidance)}
                    className={`w-full h-16 rounded-[24px] flex items-center justify-between gap-2 px-4 transition-all relative overflow-hidden group border-4 ${
                      settings.vocalGuidance 
                        ? 'bg-berry-pink border-berry-pink text-white shadow-xl shadow-berry-pink/30' 
                        : 'bg-stone-100 border-stone-200 text-stone-500 hover:border-stone-300'
                    }`}
                  >
                    <span className="font-black uppercase tracking-wide text-xs relative z-10">
                      {settings.vocalGuidance ? 'Désactiver' : 'Activer'}
                    </span>
                    <div className={`shrink-0 w-12 h-7 rounded-full border-4 relative transition-all duration-500 ${
                      settings.vocalGuidance ? 'bg-white border-white' : 'bg-stone-300 border-stone-300'
                    }`}>
                      <motion.div 
                        animate={{ x: settings.vocalGuidance ? 20 : 0 }}
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full ${
                          settings.vocalGuidance ? 'bg-berry-pink' : 'bg-white'
                        }`}
                      />
                    </div>
                  </button>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => updateSettings({ highContrast: !settings.highContrast })}
                    onMouseEnter={() => announce(settings.highContrast ? "Contraste élevé activé. Cliquez pour désactiver." : "Contraste élevé désactivé. Cliquez pour activer.")}
                    className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${settings.highContrast ? 'bg-kofi-blue text-white' : 'hover:bg-mint-bg text-stone-600'}`}
                  >
                    <Palette size={20} />
                    <span className="text-xs font-black uppercase tracking-widest">Contraste Élevé</span>
                    <div className={`ml-auto w-10 h-5 rounded-full relative transition-all ${settings.highContrast ? 'bg-white' : 'bg-stone-200'}`}>
                      <motion.div 
                        animate={{ x: settings.highContrast ? 20 : 0 }}
                        className={`absolute top-1 left-1 w-3 h-3 rounded-full ${settings.highContrast ? 'bg-kofi-blue' : 'bg-white'}`} 
                      />
                    </div>
                  </button>

                  <button
                    onClick={() => updateSettings({ extraLargeButtons: !settings.extraLargeButtons, largeIcons: !settings.extraLargeButtons })}
                    onMouseEnter={() => announce(settings.extraLargeButtons ? "Grands boutons activés. Cliquez pour désactiver." : "Grands boutons désactivés. Cliquez pour activer.")}
                    className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${settings.extraLargeButtons ? 'bg-sunny-yellow text-black' : 'hover:bg-mint-bg text-stone-600'}`}
                  >
                    <Maximize size={20} />
                    <span className="text-xs font-black uppercase tracking-widest">Grands Boutons</span>
                    <div className={`ml-auto w-10 h-5 rounded-full relative transition-all ${settings.extraLargeButtons ? 'bg-black/20' : 'bg-stone-200'}`}>
                      <motion.div 
                        animate={{ x: settings.extraLargeButtons ? 20 : 0 }}
                        className={`absolute top-1 left-1 w-3 h-3 rounded-full bg-white`} 
                      />
                    </div>
                  </button>

                  <button
                    onClick={() => updateSettings({ largeText: !settings.largeText })}
                    onMouseEnter={() => announce(settings.largeText ? "Texte agrandi activé. Cliquez pour désactiver." : "Texte agrandi désactivé. Cliquez pour activer.")}
                    className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${settings.largeText ? 'bg-stone-800 text-white' : 'hover:bg-mint-bg text-stone-600'}`}
                  >
                    <Sliders size={20} />
                    <span className="text-xs font-black uppercase tracking-widest">Texte Agrandi</span>
                    <div className={`ml-auto w-10 h-5 rounded-full relative transition-all ${settings.largeText ? 'bg-white/20' : 'bg-stone-200'}`}>
                      <motion.div 
                        animate={{ x: settings.largeText ? 20 : 0 }}
                        className={`absolute top-1 left-1 w-3 h-3 rounded-full bg-white`} 
                      />
                    </div>
                  </button>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <button
                    onClick={handlePushToggle}
                    onMouseEnter={() => announce("Modifier les réglages des notifications push")}
                    className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${pushEnabled ? 'bg-kofi-blue text-white' : 'hover:bg-mint-bg text-stone-600'}`}
                  >
                    <BellRing size={20} />
                    <span className="text-xs font-black uppercase tracking-widest">Notifications Push</span>
                  </button>
                </div>
              </div>
            </div>

            <button 
              onClick={logout}
              className="w-full p-8 rounded-[40px] bg-red-50 text-red-500 font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all shadow-xl shadow-red-100/50"
            >
              <LogOut size={20} />
              Déconnexion
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
};
