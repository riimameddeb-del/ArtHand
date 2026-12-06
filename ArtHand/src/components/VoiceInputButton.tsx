import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { getSpeechRecognition, notifyDictation } from '../lib/speechRecognition';

interface VoiceInputButtonProps {
  /** Nom du champ, lu à voix haute : « Dictez le titre ». */
  fieldLabel: string;
  /** Reçoit le texte dicté. */
  onResult: (text: string) => void;
}

/**
 * Bouton micro placé à côté d'un champ de formulaire : l'utilisateur dicte au lieu de taper.
 * Utile pour les profils aveugle et moteur. N'apparaît pas si le navigateur ne gère pas la reconnaissance vocale.
 */
export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({ fieldLabel, onResult }) => {
  const { announce, settings } = useAccessibility();
  const [recording, setRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const SpeechRecognition = getSpeechRecognition();

  useEffect(() => () => {
    recognitionRef.current?.abort?.();
  }, []);

  if (!SpeechRecognition || settings.disabilityType === 'sourd') return null;

  const finish = () => {
    setRecording(false);
    recognitionRef.current = null;
    notifyDictation(false);
  };

  const toggle = () => {
    if (recording) {
      recognitionRef.current?.stop();
      return;
    }
    notifyDictation(true); // met en pause les commandes vocales
    const rec = new SpeechRecognition();
    rec.lang = 'fr-FR';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      onResult(text);
      announce(`${fieldLabel} : ${text}`, true);
    };
    rec.onerror = () => finish();
    rec.onend = () => finish();
    // Laisse le temps à l'autre reconnaissance de s'arrêter
    setTimeout(() => {
      try {
        rec.start();
        recognitionRef.current = rec;
        setRecording(true);
        announce(`Dictez ${fieldLabel.toLowerCase()}`, true);
      } catch {
        finish();
      }
    }, 350);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={recording ? `Arrêter la dictée : ${fieldLabel}` : `Dicter : ${fieldLabel}`}
      title={recording ? 'Arrêter la dictée' : `Dicter ${fieldLabel.toLowerCase()}`}
      className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-md
        ${recording ? 'bg-berry-pink text-white animate-pulse' : 'bg-white text-kofi-blue hover:bg-kofi-blue hover:text-white'}`}
    >
      {recording ? <Square size={20} /> : <Mic size={22} />}
    </button>
  );
};
