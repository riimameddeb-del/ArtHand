import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { Check, X, Mic } from 'lucide-react';
import { stopSpeaking } from '../lib/speech';

export const VocalWizard = () => {
  const { settings, announce, setVocalGuidance, hasInteracted } = useAccessibility();
  const { user, loading } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const question = "Bonjour et bienvenue sur ArtHand ! Avez-vous besoin d'un assistant vocal pour vous aider ? Dites Oui ou Non.";

  // La question « Avez-vous besoin d'un assistant vocal ? » n'est posée qu'une seule fois par appareil,
  // à un visiteur non connecté (pour qu'une personne aveugle puisse être guidée dès l'arrivée).
  // Un compte connecté a déjà son profil : la question ne s'affiche jamais pour lui.
  const shouldAsk = !loading && !user && !settings.hasConfiguredVocal;

  useEffect(() => {
    if (shouldAsk) {
      setIsVisible(true);
      // Auto-play the message when it becomes visible
      const timer = setTimeout(() => {
        announce(question, true);
        startListening();
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      stopListening();
    }
  }, [shouldAsk]); // eslint-disable-line react-hooks/exhaustive-deps

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch (err) {
        console.error("Speech stop error:", err);
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'fr-FR';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event: any) => {
        const text = event.results[event.results.length - 1][0].transcript.toLowerCase();
        if (text.includes('oui') || text.includes('activer') || text.includes('ok')) {
          handleChoice(true);
        } else if (text.includes('non') || text.includes('refuser')) {
          handleChoice(false);
        }
      };

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false); // micro refusé : on garde les boutons

      try {
        recognition.start();
        recognitionRef.current = recognition;
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  const handleChoice = (enabled: boolean, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Immediate local hide to ensure responsiveness
    setIsVisible(false);
    
    stopSpeaking();
    stopListening();
    
    setVocalGuidance(enabled);
    if (enabled) {
      announce("Parfait ! Je suis là pour vous aider. Que voulez-vous faire ?");
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
               handleChoice(false);
            }
          }}
          className="fixed inset-0 z-[10000] bg-black/90 flex items-center justify-center p-6 backdrop-blur-xl cursor-default"
        >
          <div className="max-w-xl w-full text-center pointer-events-auto">
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[60px] p-12 border-8 border-sunny-yellow"
            >
              <div className="flex justify-center mb-8">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center ${isListening ? 'bg-berry-pink animate-pulse' : 'bg-stone-100 text-stone-500'}`}>
                   {isListening ? <Mic size={48} className="text-white" /> : <Mic size={48} />}
                </div>
              </div>

              <h2 className="text-3xl font-black text-kofi-blue mb-6">Assistant Vocal</h2>
              <p className="text-xl font-bold text-stone-600 mb-12">{question}</p>

              <div className="grid grid-cols-1 gap-6">
                <button
                  type="button"
                  onClick={(e) => handleChoice(true, e)}
                  onMouseEnter={() => announce("Bouton Oui, j'ai besoin. Appuyez pour activer l'assistant vocal", true)}
                  className="w-full py-8 rounded-[40px] bg-green-500 text-white text-2xl font-black flex items-center justify-center gap-4 shadow-2xl shadow-green-500/30 hover:scale-105 active:scale-95 transition-all"
                >
                  <Check size={40} />
                  OUI, J'AI BESOIN
                </button>
                <button
                  type="button"
                  onClick={(e) => handleChoice(false, e)}
                  onMouseEnter={() => announce("Bouton Non merci. Appuyez pour continuer sans assistant vocal", true)}
                  className="w-full py-8 rounded-[40px] bg-stone-100 text-stone-500 text-2xl font-black flex items-center justify-center gap-4 hover:bg-stone-200 transition-all border-4 border-transparent active:border-stone-300"
                >
                  <X size={40} />
                  NON MERCI
                </button>
              </div>

              {isListening && (
                <p className="mt-8 text-berry-pink font-black animate-bounce">Dites "Oui" ou "Non"</p>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
      {!isVisible && settings.vocalGuidance && !hasInteracted && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={() => {
            // The hasInteracted listener in Provider will trigger
            announce("Audio activé", true);
          }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] px-8 py-4 bg-berry-pink text-white font-black rounded-full shadow-2xl flex items-center gap-3 animate-bounce"
        >
          <Mic size={24} />
          ACTIVER L'AUDIO
        </motion.button>
      )}
    </AnimatePresence>
  );
};
