/**
 * Petits utilitaires autour de la reconnaissance vocale du navigateur (Web Speech API).
 * Fonctionne dans Chrome et Edge ; les autres navigateurs affichent simplement l'interface sans micro.
 */

export const getSpeechRecognition = (): any => {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
};

export const isSpeechRecognitionSupported = () => !!getSpeechRecognition();

/**
 * Une seule reconnaissance vocale peut tourner à la fois dans le navigateur.
 * Quand une dictée de champ démarre, on prévient l'écoute des commandes pour qu'elle se mette en pause.
 */
export const DICTATION_EVENT = 'arthand:dictation';

export const notifyDictation = (active: boolean) => {
  window.dispatchEvent(new CustomEvent(DICTATION_EVENT, { detail: { active } }));
};
