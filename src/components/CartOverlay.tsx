import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useNavigate } from 'react-router-dom';

export const CartOverlay: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeFromCart, total } = useCart();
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
  const navigate = useNavigate();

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
            aria-label="Mon panier"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 right-0 h-full w-full sm:w-[500px] z-[120] shadow-2xl flex flex-col overflow-hidden ${settings.highContrast ? 'bg-black text-white' : 'bg-black text-white'}`}
          >
            <div className={`p-8 border-b-2 flex items-center justify-between ${settings.highContrast ? 'border-white' : 'border-stone-800'}`}>
              <div className="flex items-center gap-6">
                <div className={`w-16 h-16 flex items-center justify-center rounded-[20px] ${settings.highContrast ? 'bg-white text-black' : 'bg-white text-black shadow-2xl'} ${settings.largeIcons ? 'scale-110' : ''}`}>
                  <ShoppingBag size={settings.largeIcons ? 32 : 28} />
                </div>
                <div>
                  <h2 className={`font-black tracking-tighter uppercase italic leading-none ${settings.largeText ? 'text-4xl' : 'text-2xl'}`}>Mon Panier</h2>
                  <p className={`font-black text-red-500 uppercase tracking-[0.3em] mt-2 ${settings.largeText ? 'text-sm' : 'text-[10px]'}`}>{items.length} Articles</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                ref={closeRef}
                aria-label="Fermer le panier"
                onMouseEnter={() => announce("Fermer le panier")}
                className={`p-4 rounded-2xl transition-all hover:scale-110 active:scale-90 ${settings.highContrast ? 'bg-white text-black' : 'text-white'}`}
              >
                <X size={32} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6">
                  <div className="w-32 h-32 rounded-full bg-stone-900/50 flex items-center justify-center mb-8">
                    <ShoppingBag size={48} className="text-stone-500" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Le panier est vide</h3>
                  <p className="text-stone-500 font-bold text-sm leading-relaxed mb-8">
                    L'art n'attend que vous.
                  </p>
                  <button 
                    onClick={onClose}
                    className="px-10 py-5 bg-berry-pink rounded-[32px] font-black uppercase tracking-widest text-xs text-white"
                  >
                    Découvrir l'Artisanat
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div 
                    layout
                    key={item.id}
                    className={`group relative p-6 rounded-[40px] border-4 transition-all duration-500 ${
                      settings.highContrast 
                        ? 'border-white bg-black' 
                        : 'border-stone-800 bg-stone-900/40 hover:bg-stone-900 hover:border-berry-pink shadow-2xl'
                    }`}
                  >
                    <div className="flex flex-col gap-6">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 rounded-[20px] overflow-hidden shrink-0 border-4 border-stone-800">
                          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <h4 className={`font-black uppercase tracking-tight leading-tight truncate ${
                              settings.largeText ? 'text-xl' : 'text-lg'
                            }`}>
                              {item.title}
                            </h4>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-500 hover:text-red-400 transition-colors ml-2"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                          <p className="text-berry-pink text-[10px] font-black uppercase tracking-widest mt-1">Artisanat Inclusif</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-4 bg-black p-2 rounded-[24px] border-2 border-stone-800">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-stone-800 text-white hover:bg-stone-700 transition-all active:scale-90"
                          >
                            <Minus size={18} strokeWidth={4} />
                          </button>
                          <span className="text-lg font-black w-6 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-black hover:bg-stone-200 transition-all active:scale-90"
                          >
                            <Plus size={18} strokeWidth={4} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className={`font-black serif text-sunny-yellow ${settings.largeText ? 'text-2xl' : 'text-xl'}`}>
                            {item.price * item.quantity}€
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className={`p-8 border-t-2 ${settings.highContrast ? 'bg-black border-white' : 'bg-black border-stone-800'} space-y-6 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]`}>
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-black uppercase tracking-[0.4em] text-[10px]">Total commande</span>
                <span className={`font-black tracking-tight ${settings.largeText ? 'text-5xl' : 'text-4xl'} text-white`}>{total}€</span>
              </div>
              <button 
                disabled={items.length === 0}
                onClick={() => {
                  onClose();
                  navigate('/checkout');
                }}
                onMouseEnter={() => announce(`Passer au paiement sécurisé. Total de ${total} euros.`)}
                className={`w-full py-6 rounded-[32px] font-black uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-4 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale ${
                  settings.highContrast ? 'bg-white text-black' : 'bg-gradient-to-r from-orange-500 to-berry-pink text-white shadow-orange-900/40'
                } ${settings.largeText ? 'text-xl' : 'text-sm'}`}
              >
                Passer au paiement
                <ArrowRight size={24} />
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
