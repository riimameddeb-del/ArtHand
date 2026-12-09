import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, X, Trash2, ShoppingCart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useCart } from '../context/CartContext';

export const FavoritesOverlay: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const { settings, announce } = useAccessibility();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose; // évite de relancer l'effet à chaque rendu

  // Accessibilité clavier : à l'ouverture, le focus va sur « Fermer » ; Échap ferme la fenêtre ;
  // à la fermeture, le focus revient sur le bouton qui l'avait ouverte.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [isOpen]);
  const { addToCart } = useCart();

  // Rendu directement dans <body> : la barre de navigation a un effet de flou (backdrop-blur)
  // qui, sinon, enferme ce panneau "fixed" dans sa propre hauteur.
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/60 z-[110] backdrop-blur-sm"
          />
          <motion.div 
            role="dialog"
            aria-modal="true"
            aria-label="Mes favoris"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 right-0 h-full w-full sm:w-[500px] z-[120] flex flex-col ${settings.highContrast ? 'bg-black text-white' : 'bg-black text-white'}`}
          >
            {/* Header */}
            <div className={`p-8 border-b-2 flex items-center justify-between sticky top-0 z-[130] ${settings.highContrast ? 'border-white' : 'border-stone-800'}`}>
              <div className="flex items-center gap-6">
                <div className={`w-16 h-16 flex items-center justify-center rounded-[20px] ${settings.highContrast ? 'bg-white text-black' : 'bg-white text-black shadow-2xl'} ${settings.largeIcons ? 'scale-110' : ''}`}>
                  <Heart size={settings.largeIcons ? 32 : 28} fill="currentColor" />
                </div>
                <div>
                  <h2 className={`font-black tracking-tighter uppercase italic leading-none ${settings.largeText ? 'text-4xl' : 'text-2xl'}`}>Mes Favoris</h2>
                  <p className={`font-black text-berry-pink uppercase tracking-[0.3em] mt-2 ${settings.largeText ? 'text-sm' : 'text-[10px]'}`}> {favorites.length} coups de cœur </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                ref={closeRef}
                aria-label="Fermer les favoris"
                onMouseEnter={() => announce("Fermer les favoris")}
                className={`p-4 rounded-2xl transition-all hover:scale-110 active:scale-90 ${settings.highContrast ? 'bg-white text-black' : 'text-white'}`}
              >
                <X size={32} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              {favorites.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-32 h-32 rounded-full bg-stone-900/50 flex items-center justify-center mb-8"
                  >
                    <Heart size={48} className="text-stone-500" />
                  </motion.div>
                  <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Votre cœur est libre</h3>
                  <p className="text-stone-500 font-bold text-sm mb-8 leading-relaxed">
                    Parcourez notre galerie.
                  </p>
                  <button 
                    onClick={onClose}
                    className={`px-10 py-5 rounded-[32px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95 bg-berry-pink text-white`}
                  >
                    Découvrir
                  </button>
                </div>
              ) : (
                <div className="grid gap-6 grid-cols-1">
                  {favorites.map((item, idx) => (
                    <motion.div 
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`group relative flex flex-col overflow-hidden rounded-[40px] border-4 transition-all duration-500 ${
                        settings.highContrast 
                          ? 'border-white bg-black' 
                          : 'border-stone-800 bg-stone-900/40 hover:bg-stone-900 hover:border-berry-pink'
                      }`}
                    >
                      {/* Image Frame */}
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={item.imageUrl} 
                          alt={item.title} 
                          className="w-full h-full object-cover" 
                        />
                        <button 
                          onClick={() => {
                            toggleFavorite(item);
                            announce(`Retiré de vos favoris : ${item.title}`);
                          }}
                          className={`absolute top-4 right-4 p-3 rounded-2xl transition-all z-20 ${
                            settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-xl shadow-berry-pink/40'
                          }`}
                        >
                          <Heart size={20} fill="currentColor" />
                        </button>
                      </div>
                      
                      {/* Content */}
                      <div className="p-6 flex flex-col gap-4">
                        <div>
                          <h4 className={`font-black uppercase italic leading-tight mb-1 ${
                            settings.largeText ? 'text-2xl' : 'text-xl'
                          }`}>
                            {item.title}
                          </h4>
                          <p className="text-berry-pink font-black uppercase tracking-[0.2em] text-[10px]">
                            {item.artistName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className={`font-black serif text-sunny-yellow ${
                             settings.largeText ? 'text-3xl' : 'text-2xl'
                           }`}>
                             {item.price}€
                          </span>
                          
                          <button 
                            onClick={() => {
                              addToCart(item); // annonce et notification gérées par le panier
                            }}
                            className={`px-6 py-4 rounded-[24px] font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 ${
                              settings.highContrast ? 'bg-white text-black' : 'bg-white text-black'
                            }`}
                          >
                            <ShoppingCart size={16} />
                            Ajouter
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className={`p-8 border-t-2 bg-black sticky bottom-0 ${settings.highContrast ? 'border-white' : 'border-stone-800'}`}>
               <button 
                onClick={onClose}
                className={`w-full h-16 rounded-[32px] font-black uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-4 transition-all hover:scale-105 active:scale-95 ${
                  settings.highContrast ? 'bg-white text-black' : 'bg-stone-800 text-stone-500'
                }`}
              >
                Retour à la galerie
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    ,
    document.body
  );
};
