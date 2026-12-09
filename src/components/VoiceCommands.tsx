import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { parseVoiceCommand } from '../lib/voiceCommands';
import { getSpeechRecognition, DICTATION_EVENT } from '../lib/speechRecognition';
import { stopSpeaking } from '../lib/speech';

/**
 * Navigation par commandes vocales.
 * Active uniquement quand l'assistant vocal est activé et qu'un compte est connecté.
 * Exemple : « Je veux vendre un tableau » → ouvre le formulaire de publication.
 */
export const VoiceCommands: React.FC = () => {
  const { settings, announce, hasInteracted } = useAccessibility();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [listening, setListening] = useState(false);
  const [paused, setPaused] = useState(false); // l'utilisateur a coupé le micro
  const [lastHeard, setLastHeard] = useState('');
  const recognitionRef = useRef<any>(null);
  const dictatingRef = useRef(false);
  const shouldRunRef = useRef(false);

  const SpeechRecognition = getSpeechRecognition();
  const enabled = !!user && settings.vocalGuidance && settings.disabilityType !== 'sourd' && !!SpeechRecognition;

  const handleTranscript = useCallback((transcript: string) => {
    setLastHeard(transcript);
    const action = parseVoiceCommand(transcript, user?.role);
    switch (action.type) {
      case 'navigate':
        navigate(action.path);
        announce(action.message);
        break;
      case 'back':
        navigate(-1);
        announce(action.message);
        break;
      case 'logout':
        announce(action.message);
        logout();
        navigate('/auth');
        break;
      case 'stop':
        stopSpeaking();
        break;
      case 'help':
      case 'denied':
      case 'unknown':
        announce(action.message);
        break;
    }
  }, [announce, logout, navigate, user?.role]);

  const stop = useCallback(() => {
    shouldRunRef.current = false;
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onend = null;
      rec.onresult = null;
      try { rec.stop(); } catch { /* déjà arrêtée */ }
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    if (!SpeechRecognition || recognitionRef.current || dictatingRef.current) return;
    shouldRunRef.current = true;
    const rec = new SpeechRecognition();
    rec.lang = 'fr-FR';
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (event: any) => {
      // On ignore ce que le micro entend pendant que l'assistant parle (sinon il s'écouterait lui-même)
      if (window.speechSynthesis?.speaking) return;
      const result = event.results[event.results.length - 1];
      if (result.isFinal) handleTranscript(result[0].transcript);
    };
    rec.onstart = () => setListening(true);
    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        shouldRunRef.current = false;
        setPaused(true);
        announce("Le micro n'est pas autorisé. Autorisez-le dans votre navigateur pour utiliser les commandes vocales.", true);
      }
    };
    rec.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      // Chrome coupe l'écoute après un silence : on relance tant qu'elle doit tourner
      if (shouldRunRef.current && !dictatingRef.current) {
        setTimeout(() => { if (shouldRunRef.current) start(); }, 300);
      }
    };

    try {
      rec.start();
      recognitionRef.current = rec;
    } catch {
      recognitionRef.current = null;
    }
  }, [SpeechRecognition, announce, handleTranscript]);

  // Démarre / arrête selon le profil (le navigateur exige une première interaction de l'utilisateur)
  useEffect(() => {
    if (enabled && hasInteracted && !paused) start();
    else stop();
    return () => stop();
  }, [enabled, hasInteracted, paused, start, stop]);

  // Pause pendant la dictée d'un champ de formulaire
  useEffect(() => {
    const onDictation = (e: Event) => {
      const active = (e as CustomEvent).detail?.active;
      dictatingRef.current = !!active;
      if (active) {
        stop();
      } else if (enabled && hasInteracted && !paused) {
        setTimeout(start, 400);
      }
    };
    window.addEventListener(DICTATION_EVENT, onDictation);
    return () => window.removeEventListener(DICTATION_EVENT, onDictation);
  }, [enabled, hasInteracted, paused, start, stop]);

  // Avant le premier clic, le bouton « Activer l'audio » occupe le bas de l'écran : on attend
  if (!enabled || !hasInteracted) return null;

  return (
    <div className="fixed bottom-6 left-6 z-[9000] flex flex-col items-start gap-2">
      <AnimatePresence>
        {lastHeard && listening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-xs px-4 py-2 rounded-2xl bg-black/80 text-white text-sm font-bold"
            aria-live="polite"
          >
            « {lastHeard} »
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => {
          if (paused) {
            setPaused(false);
            announce('Commandes vocales activées. Dites aide pour connaître les commandes.', true);
          } else {
            setPaused(true);
            announce('Commandes vocales en pause.', true);
          }
        }}
        aria-pressed={!paused}
        title={paused ? 'Activer les commandes vocales' : 'Commandes vocales actives (dites « aide »)'}
        className={`flex items-center gap-3 px-5 py-4 rounded-full font-black text-sm shadow-2xl transition-all
          ${paused ? 'bg-stone-200 text-stone-600' : 'bg-berry-pink text-white'}
          ${listening ? 'ring-4 ring-berry-pink/30 animate-pulse' : ''}`}
      >
        {paused ? <MicOff size={22} /> : <Mic size={22} />}
        <span>{paused ? 'Commandes vocales en pause' : 'Je vous écoute… (dites « aide »)'}</span>
      </button>
    </div>
  );
};
