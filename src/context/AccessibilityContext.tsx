import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';
import { DisabilityType, AccessibilitySettings } from '../types';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  shouldShake?: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  setDisabilityMode: (type: DisabilityType) => void;
  updateSettings: (updates: Partial<AccessibilitySettings>) => void;
  announce: (text: string, force?: boolean) => void;
  visualAlert: (type: 'success' | 'error' | 'info', message?: string) => void;
  setVocalGuidance: (enabled: boolean) => void;
  hasInteracted: boolean;
  notifications: Notification[];
  removeNotification: (id: string) => void;
  confirmAction: (message: string, onConfirm: () => void) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode, initialType?: DisabilityType }> = ({ children, initialType = 'none' }) => {
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info' } | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [confirmation, setConfirmation] = useState<{ message: string; onConfirm: () => void } | null>(null);
  
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const base: AccessibilitySettings = {
      highContrast: false,
      darkMode: false,
      largeIcons: false,
      simplifiedUI: false,
      screenReaderOptimized: false,
      vibrationFeedback: false,
      disabilityType: initialType as DisabilityType,
      extraLargeButtons: false,
      vocalGuidance: false,
      hasConfiguredVocal: false,
      largeText: false,
    };
    try {
      const saved = localStorage.getItem('arthand_accessibility');
      return saved ? { ...base, ...JSON.parse(saved) } : base;
    } catch {
      return base;
    }
  });

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const visualAlert = useCallback((type: 'success' | 'error' | 'info', message?: string) => {
    if (settings.vibrationFeedback || message) {
      setAlert({ type });
      setTimeout(() => setAlert(null), 3000);
    }

    if (message) {
      const id = Math.random().toString(36).substr(2, 9);
      setNotifications(prev => [...prev, { id, message, type, shouldShake: settings.vibrationFeedback }]);
      setTimeout(() => removeNotification(id), 5000);
    }
  }, [settings.vibrationFeedback, removeNotification]);

  const confirmAction = useCallback((message: string, onConfirm: () => void) => {
    if (settings.simplifiedUI) {
      setConfirmation({ message, onConfirm });
    } else {
      onConfirm();
    }
  }, [settings.simplifiedUI]);

  useEffect(() => {
    const handleInteraction = () => {
      setHasInteracted(true);
      if ('speechSynthesis' in window) {
        const silent = new SpeechSynthesisUtterance('');
        window.speechSynthesis.speak(silent);
      }
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('arthand_accessibility', JSON.stringify(settings));
    } catch {
      // Stockage indisponible (navigation privée stricte) : les réglages restent en mémoire
    }
  }, [settings]);

  const announce = useCallback((text: string, force: boolean = false) => {
    if (settings.disabilityType === 'sourd') return; // Absolute silence for deaf mode
    
    // La voix ne parle que si l'assistant vocal est activé (ou si on force, ex. la question de l'assistant)
    if (force || (settings.vocalGuidance && hasInteracted)) {
      speak(text);
    }
  }, [settings.vocalGuidance, settings.disabilityType, hasInteracted]);

  const setVocalGuidance = useCallback((enabled: boolean) => {
    setSettings(prev => ({ ...prev, vocalGuidance: enabled, hasConfiguredVocal: true }));
    
    if (enabled) {
      announce("Assistant vocal activé, je suis là pour vous aider", true);
    } else {
      announce("Assistant vocal désactivé", true);
    }
  }, [announce]);

  const updateSettings = useCallback((updates: Partial<AccessibilitySettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const { user } = useAuth();
  const lastUidRef = useRef<string | null | undefined>(undefined);

  const setDisabilityMode = useCallback((type: DisabilityType) => {
    setSettings(prev => {
      // Don't skip if type is the same, because we want to be able to reset if something was manually changed
      
      // Default baseline settings
      let newSettings: AccessibilitySettings = {
        ...prev,
        disabilityType: type,
        highContrast: false,
        largeIcons: false,
        largeText: false,
        simplifiedUI: false,
        extraLargeButtons: false,
        screenReaderOptimized: false,
        vibrationFeedback: false,
      };

      switch (type) {
        case 'aveugle':
          newSettings.highContrast = true;
          newSettings.darkMode = true;
          newSettings.largeIcons = true;
          newSettings.screenReaderOptimized = true;
          newSettings.vocalGuidance = true;
          newSettings.hasConfiguredVocal = true;
          newSettings.largeText = true;
          break;
        case 'sourd':
          newSettings.vibrationFeedback = true;
          newSettings.vocalGuidance = false;
          newSettings.highContrast = false;
          newSettings.darkMode = false;
          break;
        case 'moteur':
          newSettings.vocalGuidance = false;
          newSettings.largeIcons = true;
          newSettings.extraLargeButtons = true;
          break;
        case 'cognitif':
          newSettings.vocalGuidance = false;
          newSettings.simplifiedUI = true;
          newSettings.highContrast = false; 
          newSettings.darkMode = false;
          newSettings.largeText = true;
          newSettings.largeIcons = true;
          break;
        case 'none':
        case 'autre':
          // Interface standard : aucune aide imposée (l'utilisateur peut tout activer via le menu ⚙️)
          newSettings.vocalGuidance = false;
          newSettings.darkMode = false;
          break;
      }
      return newSettings;
    });
  }, []);

  // Synchronise l'interface avec le profil du compte :
  // - à la connexion, on applique le profil enregistré (y compris "Aucun" = interface standard),
  //   pour qu'un compte normal n'hérite pas du mode d'un autre utilisateur sur le même appareil ;
  // - à la déconnexion, on revient à l'interface standard.
  // Les changements faits ensuite via le menu ⚙️ ne sont pas écrasés.
  useEffect(() => {
    const uid = user?.uid ?? null;
    if (lastUidRef.current === undefined) {
      // Premier rendu : si un compte est déjà connecté, on applique son profil
      lastUidRef.current = uid;
      if (uid && user?.disabilityType) setDisabilityMode(user.disabilityType);
      return;
    }
    if (uid === lastUidRef.current) return;
    const wasLoggedIn = lastUidRef.current !== null;
    lastUidRef.current = uid;

    if (uid && user?.disabilityType) {
      setDisabilityMode(user.disabilityType);
      if (user.disabilityType !== 'aveugle') {
        // Seul le profil Aveugle active la voix automatiquement
        setSettings(prev => ({ ...prev, vocalGuidance: false, hasConfiguredVocal: true, darkMode: false }));
      }
    } else if (!uid && wasLoggedIn) {
      setDisabilityMode('none');
      setSettings(prev => ({ ...prev, vocalGuidance: false, darkMode: false }));
    }
  }, [user?.uid, user?.disabilityType, setDisabilityMode]);

  const value = useMemo(() => ({ 
    settings, 
    setDisabilityMode, 
    updateSettings,
    announce, 
    visualAlert, 
    setVocalGuidance, 
    hasInteracted,
    notifications,
    removeNotification,
    confirmAction
  }), [settings, setDisabilityMode, updateSettings, announce, visualAlert, setVocalGuidance, hasInteracted, notifications, removeNotification, confirmAction]);

  return (
    <AccessibilityContext.Provider value={value}>
      {/* Animations réduites : si le système le demande, ou pour le profil Cognitif (interface simplifiée) */}
      <MotionConfig reducedMotion={settings.simplifiedUI ? 'always' : 'user'}>
      <div 
        data-large-text={settings.largeText}
        data-reduce-motion={settings.simplifiedUI}
        data-high-contrast={settings.highContrast}
        className={`min-h-screen transition-all duration-500 
        ${settings.highContrast ? 'bg-black text-white' : settings.darkMode ? 'bg-stone-950 text-stone-100 dark' : 'bg-mint-bg text-stone-900'} 
        ${settings.largeText ? 'text-lg' : 'text-base font-medium'} 
        ${settings.simplifiedUI ? 'font-sans' : ''}
        ${settings.screenReaderOptimized ? 'selection:bg-sunny-yellow selection:text-black' : ''}
      `}>
        <AnimatePresence>
          {alert && (
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: 12 }}
              exit={{ height: 0 }}
              className={`fixed top-0 left-0 right-0 z-[9999] ${
                alert.type === 'success' ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.8)]' : 
                alert.type === 'error' ? 'bg-red-500 shadow-[0_0_20px_rgba(239,44,44,0.8)]' : 
                'bg-kofi-blue'
              }`}
            />
          )}
          
          {confirmation && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-[40px] p-10 max-w-md w-full border-4 border-sunny-yellow shadow-2xl"
              >
                <h3 className="text-2xl font-black text-kofi-blue mb-6 uppercase tracking-tight">Confirmer l'action</h3>
                <p className="text-lg font-bold text-stone-600 mb-10">{confirmation.message}</p>
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => {
                      confirmation.onConfirm();
                      setConfirmation(null);
                      announce("Action confirmée");
                    }}
                    onMouseEnter={() => announce("Bouton Oui, confirmer")}
                    className="w-full py-6 bg-kofi-blue text-white rounded-3xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-kofi-blue/20"
                  >
                    Oui, Continuer
                  </button>
                  <button 
                    onClick={() => setConfirmation(null)}
                    onMouseEnter={() => announce("Bouton Non, annuler")}
                    className="w-full py-6 bg-stone-100 text-stone-500 rounded-3xl font-black uppercase tracking-widest hover:bg-stone-200 transition-all font-sans"
                  >
                    Non, Annuler
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {children}
      </div>
      </MotionConfig>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return context;
};
