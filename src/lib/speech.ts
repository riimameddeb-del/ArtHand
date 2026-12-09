export const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    // Some browsers need a "dummy" call to start the engine
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.0; 
    utterance.pitch = 1;
    
    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Look for Google French or any French voice
        const frVoice = voices.find(v => v.lang.includes('fr-FR') && v.name.includes('Google')) || 
                        voices.find(v => v.lang.includes('fr-FR')) ||
                        voices.find(v => v.lang.startsWith('fr'));
        if (frVoice) {
          utterance.voice = frVoice;
        }
      }
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoiceAndSpeak();
        window.speechSynthesis.onvoiceschanged = null;
      };
    } else {
      setVoiceAndSpeak();
    }
  }
};

export const stopSpeaking = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
