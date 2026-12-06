import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibility } from '../context/AccessibilityContext';
import { ChevronRight, Sparkles, User, ShoppingCart, Eye, ArrowRight } from 'lucide-react';

interface Step {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const STEPS: Step[] = [
  {
    title: "Bienvenue sur ArtHand",
    description: "Ici, vous pouvez découvrir et acheter de l'art créé par des artistes extraordinaires.",
    icon: <Sparkles size={48} className="text-berry-pink" />
  },
  {
    title: "Se déplacer",
    description: "Utilisez les flèches ou cliquez pour vous déplacer dans le musée.",
    icon: <User size={48} className="text-kofi-blue" />
  },
  {
    title: "Acheter une œuvre",
    description: "Quand une œuvre vous plaît, cliquez sur 'Ajouter au Panier'.",
    icon: <ShoppingCart size={48} className="text-sunny-yellow" />
  },
  {
    title: "Besoin d'aide ?",
    description: "Je suis toujours là pour vous guider. Cliquez sur 'J'ai compris' pour commencer.",
    icon: <Eye size={48} className="text-green-500" />
  }
];

export const TutorialGuide: React.FC = () => {
  const { settings, announce } = useAccessibility();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (settings.disabilityType === 'cognitif') {
      const hasSeen = localStorage.getItem('arthand_tutorial_seen');
      if (!hasSeen) {
        setIsVisible(true);
        announce("Bonjour ! Voici un petit guide pour vous aider à utiliser ArtHand.");
      }
    }
  }, [settings.disabilityType, announce]);

  const next = () => {
    if (currentStep < STEPS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      announce(STEPS[nextStep].title + ". " + STEPS[nextStep].description);
    } else {
      setIsVisible(false);
      localStorage.setItem('arthand_tutorial_seen', 'true');
      announce("C'est parti ! Bonne exploration.");
    }
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[11000] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white rounded-[60px] p-12 max-w-lg w-full border-8 border-kofi-blue shadow-2xl text-center"
        >
          <div className="flex justify-center mb-10">
            <motion.div 
              key={currentStep}
              initial={{ scale: 0.5, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              className="p-8 bg-stone-50 rounded-full"
            >
              {STEPS[currentStep].icon}
            </motion.div>
          </div>

          <h2 className="text-3xl font-black text-stone-900 mb-6 uppercase tracking-tight">
            {STEPS[currentStep].title}
          </h2>
          
          <p className="text-xl font-bold text-stone-500 mb-12 leading-relaxed">
            {STEPS[currentStep].description}
          </p>

          <button 
            onClick={next}
            className="w-full py-8 bg-berry-pink text-white rounded-[40px] font-black text-2xl flex items-center justify-center gap-4 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-berry-pink/30"
          >
            {currentStep === STEPS.length - 1 ? "J'AI COMPRIS" : "SUIVANT"}
            <ArrowRight size={32} />
          </button>

          <div className="flex justify-center gap-3 mt-10">
            {STEPS.map((_, i) => (
              <div 
                key={i} 
                className={`h-3 rounded-full transition-all duration-500 ${i === currentStep ? 'w-12 bg-kofi-blue' : 'w-3 bg-stone-200'}`} 
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
