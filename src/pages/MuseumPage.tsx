import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  ZoomIn, 
  ShoppingCart, 
  ChevronRight, 
  ChevronLeft,
  Info,
  Palette,
  Shapes,
  PenTool,
  Maximize2,
  X,
  User,
  ExternalLink
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useCart } from '../context/CartContext';
import { Navbar } from '../components/Navbar';

interface Artwork {
  id: string;
  title: string;
  artistName: string;
  price: number;
  imageUrl: string;
  room: 'painting' | 'sculpture';
  description: string;
  colors: string;
  shapes: string;
  artistDisability: 'Sourd' | 'Aveugle' | 'Moteur' | 'Cognitif';
  xPos: number; // Internal X position in the room
}

const ROOM_WIDTH = 2500;
const INITIAL_AVATAR_X = 100;
const PROXIMITY_THRESHOLD = 150;

export const MuseumPage: React.FC = () => {
  const { settings, announce, visualAlert } = useAccessibility();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  
  // Game State
  const [currentRoom, setCurrentRoom] = useState<'painting' | 'sculpture'>('painting');
  const [avatarX, setAvatarX] = useState(INITIAL_AVATAR_X);
  const [avatarDirection, setAvatarDirection] = useState<'left' | 'right'>('right');
  const [isWalking, setIsWalking] = useState(false);
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [isVibrating, setIsVibrating] = useState(false);
  const [publishedArtworks, setPublishedArtworks] = useState<Artwork[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Load published artworks
  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const response = await fetch('/api/artworks');
        if (response.ok) {
          const data = await response.json();
          // Assign random X positions for extra dynamic feel
          const withX = data.map((a: any, i: number) => ({
            ...a,
            id: a._id, // Normalize ID
            xPos: 400 + (i * 800)
          }));
          setPublishedArtworks(withX);
        }
      } catch (err) {
        console.error("Error fetching artworks:", err);
      }
    };
    fetchArtworks();
  }, []);

  const allArtworks = useMemo(() => {
    const merged = publishedArtworks;
    if (settings.disabilityType === 'cognitif') {
      return merged.slice(0, 3).map((a, i) => ({ ...a, xPos: 600 + (i * 800) }));
    }
    return merged;
  }, [publishedArtworks, settings.disabilityType]);

  const roomArtworks = useMemo(() => {
    if (settings.disabilityType === 'cognitif') return allArtworks;
    return allArtworks.filter(a => a.room === currentRoom);
  }, [allArtworks, currentRoom, settings.disabilityType]);

  // Handle Proximity Detection
  useEffect(() => {
    const nearby = roomArtworks.find(a => Math.abs(a.xPos - avatarX) < PROXIMITY_THRESHOLD);
    
    if (nearby && nearby.id !== activeArtwork?.id) {
      setActiveArtwork(nearby);
      
      // Accessibility Feedback
      if (settings.disabilityType === 'aveugle') {
        announce(`Vous approchez d'une œuvre : ${nearby.title}, par ${nearby.artistName} (Artiste ${nearby.artistDisability}). Elle présente des ${nearby.colors} avec des ${nearby.shapes}. Prix : ${nearby.price} euros. Voulez-vous zoomer ou acheter ?`);
      }
      
      if (settings.disabilityType === 'sourd') {
        setIsVibrating(true);
        setTimeout(() => setIsVibrating(false), 500);
        visualAlert('success');
      }
    } else if (!nearby && activeArtwork) {
      setActiveArtwork(null);
    }
  }, [avatarX, roomArtworks, activeArtwork, settings.disabilityType, announce, visualAlert]);

  // Movement Logic
  const move = useCallback((newX: number) => {
    setAvatarX(prev => {
      const target = Math.max(0, Math.min(ROOM_WIDTH, newX));
      if (target > prev) setAvatarDirection('right');
      if (target < prev) setAvatarDirection('left');
      return target;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent movement if modal is open
      const modalOpen = !!document.querySelector('.fixed.inset-0.z-\\[100\\]');
      if (modalOpen) return;
      
      setIsWalking(true);
      if (e.key === 'ArrowRight') move(avatarX + 50);
      if (e.key === 'ArrowLeft') move(avatarX - 50);
    };

    const handleKeyUp = () => setIsWalking(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [avatarX, move]);

  const handleFloorClick = (e: React.MouseEvent) => {
    if (selectedArtwork) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      // Offset by current scroll position
      const clickX = e.clientX - rect.left + (avatarX - (rect.width / 2));
      move(clickX);
    }
  };

  const handleZoom = (artwork: Artwork) => {
    setSelectedArtwork(artwork);
    
    let announcement = `Zoom sur l'œuvre : ${artwork.title}.`;
    if (settings.disabilityType === 'aveugle') {
      announcement += ` Cette œuvre de l'artiste ${artwork.artistDisability} se caractérise par des ${artwork.colors} et des ${artwork.shapes}. ${artwork.description}`;
    }
    announcement += ` Vous pouvez l'ajouter au panier pour ${artwork.price} euros.`;
    
    announce(announcement);
  };

  const handleNextRoom = () => {
    const nextRoomMap: Record<string, 'painting' | 'sculpture'> = {
      'painting': 'sculpture',
      'sculpture': 'painting'
    };
    const next = nextRoomMap[currentRoom];
    setCurrentRoom(next);
    setAvatarX(INITIAL_AVATAR_X);
    announce(`Passage à la salle suivante. Bienvenue dans la salle ${next === 'painting' ? 'Peinture' : 'Sculpture'}.`);
  };

  return (
    <div className={`min-h-screen overflow-hidden ${settings.highContrast ? 'bg-black text-white' : 'bg-stone-50'}`}>
      <Navbar />

      <main className="relative h-[calc(100vh-80px)] w-full">
        {/* Game UI Overlay */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center gap-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`px-8 py-3 rounded-full flex items-center gap-4 border-4 shadow-2xl backdrop-blur-md
              ${settings.highContrast ? 'bg-black border-white' : 'bg-white/90 border-kofi-blue/20'}
            `}
          >
            <div className={`w-3 h-3 rounded-full animate-pulse ${currentRoom === 'painting' ? 'bg-berry-pink' : 'bg-kofi-blue'}`} />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-kofi-blue">
               {currentRoom === 'painting' ? 'Salle Peinture' : 'Salle Sculpture'}
            </span>
          </motion.div>

          {/* Exit Button */}
          <motion.button
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => navigate('/')}
            className={`pointer-events-auto px-6 py-2 rounded-full font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-2 shadow-xl border-2 transition-all hover:scale-105 active:scale-95
              ${settings.highContrast ? 'bg-white text-black border-white' : 'bg-white text-stone-500 border-stone-200 hover:border-kofi-blue hover:text-kofi-blue'}
            `}
          >
            <X size={14} />
            Quitter le Musée
          </motion.button>
        </div>

        {/* One-hand Navigation for Motor Impairment */}
        {settings.disabilityType === 'moteur' && (
          <>
            <motion.button
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => move(avatarX - 200)}
              aria-label="Avancer vers la gauche"
              className="absolute left-8 top-1/2 -translate-y-1/2 z-50 w-24 h-24 rounded-full bg-berry-pink text-white flex items-center justify-center shadow-2xl border-4 border-white active:scale-90 transition-all"
            >
              <ChevronLeft size={48} />
            </motion.button>
            <motion.button
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => move(avatarX + 200)}
              aria-label="Avancer vers la droite"
              className="absolute right-8 top-1/2 -translate-y-1/2 z-50 w-24 h-24 rounded-full bg-kofi-blue text-white flex items-center justify-center shadow-2xl border-4 border-white active:scale-90 transition-all"
            >
              <ChevronRight size={48} />
            </motion.button>
          </>
        )}

        {/* Proximity Interaction UI */}
        <AnimatePresence>
          {activeArtwork && (
            <motion.div 
              initial={{ opacity: 0, y: 100, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.8 }}
              className="absolute bottom-32 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-6"
            >
               <div className={`p-6 rounded-[32px] shadow-2xl border-4 text-center min-w-[300px]
                 ${settings.highContrast ? 'bg-black border-white text-white' : 'bg-white border-kofi-blue/10 text-stone-900'}
               `}>
                 <h3 className="text-2xl font-black serif mb-1">{activeArtwork.title}</h3>
                 <div className="flex items-center justify-center gap-2 mb-4">
                    <span className="text-sm font-bold text-stone-500 tracking-tight uppercase italic">{activeArtwork.artistName}</span>
                    <span className="w-1 h-1 rounded-full bg-stone-300" />
                    <span className="px-2 py-0.5 rounded-full bg-kofi-blue/10 text-[9px] font-black text-kofi-blue uppercase tracking-tighter">Artiste {activeArtwork.artistDisability}</span>
                    <span className="w-1 h-1 rounded-full bg-stone-300" />
                    <span className="text-sm font-black text-berry-pink">{activeArtwork.price}€</span>
                 </div>
                 
                 <div className="flex gap-4">
                    <button 
                      onClick={() => handleZoom(activeArtwork)}
                      className={`flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all active:scale-90
                        ${settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white hover:shadow-kofi-blue/30'}
                        ${settings.disabilityType === 'moteur' ? 'py-8 text-lg' : ''}
                      `}
                    >
                      <ZoomIn size={16} />
                      {settings.disabilityType === 'cognitif' ? 'Agrandir' : 'Voir les détails'}
                    </button>
                    <button 
                      onClick={() => addToCart(activeArtwork)}
                      className={`flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all active:scale-90
                        ${settings.highContrast ? 'bg-white text-black text-bold' : 'bg-berry-pink text-white hover:shadow-berry-pink/30'}
                        ${settings.disabilityType === 'moteur' ? 'py-8 text-lg' : ''}
                      `}
                    >
                      <ShoppingCart size={16} />
                      Acheter
                    </button>
                 </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The Museum World */}
        <div 
          ref={containerRef}
          onClick={handleFloorClick}
          className={`h-full w-full relative transition-all duration-700 cursor-cell
             ${settings.highContrast ? 'bg-zinc-950' : 'bg-stone-200'}
             ${isVibrating ? 'animate-shake' : ''}
          `}
        >
          {/* Parallax Background Layers */}
          <div className="absolute inset-0 overflow-hidden">
             {/* Walls Grid */}
             <motion.div 
               animate={{ x: -avatarX + (window.innerWidth / 2) }}
               transition={{ type: 'spring', damping: 20, stiffness: 100 }}
               className="absolute top-0 left-0 h-full flex items-center"
               style={{ width: ROOM_WIDTH + 800 }}
             >
                {/* Decorative Floor */}
                <div className={`absolute bottom-0 left-0 right-0 h-1/3 
                  ${settings.highContrast ? 'bg-zinc-900' : 'bg-stone-300'}
                `}>
                   <div className="absolute top-0 left-0 right-0 h-4 bg-black/10" />
                   <div className="grid grid-cols-[repeat(100,50px)] gap-1 opacity-20 pointer-events-none">
                      {Array.from({ length: 100 }).map((_, i) => (
                        <div key={i} className="aspect-square border border-black/5" />
                      ))}
                   </div>
                </div>

                {/* Artworks on the walls */}
                {roomArtworks.map((artwork) => (
                   <div 
                     key={artwork.id}
                     className="absolute top-1/4 -translate-y-12 transition-all duration-500"
                     style={{ left: artwork.xPos }}
                   >
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ 
                          opacity: 1, 
                          scale: activeArtwork?.id === artwork.id ? 1.1 : 1,
                          boxShadow: activeArtwork?.id === artwork.id ? '0 0 80px rgba(255,255,255,0.4)' : '0 20px 40px rgba(0,0,0,0.1)'
                        }}
                        className={`p-4 rounded-sm border-8 transition-all
                          ${settings.highContrast ? 'bg-black border-white' : 'bg-white border-stone-800'}
                          ${activeArtwork?.id === artwork.id ? (settings.highContrast ? 'border-sunny-yellow ring-4 ring-sunny-yellow' : 'border-stone-900 scale-105') : ''}
                        `}
                      >
                         <div className="w-64 h-80 overflow-hidden relative">
                           <img 
                             src={artwork.imageUrl} 
                             alt={artwork.title}
                             className={`w-full h-full object-cover transition-all duration-500
                                ${activeArtwork?.id === artwork.id ? 'brightness-110' : 'brightness-75 grayscale-[0.2]'}
                             `}
                           />
                           {activeArtwork?.id !== artwork.id && <div className="absolute inset-0 bg-black/10" />}
                         </div>
                         <div className="mt-4 text-center">
                            <div className="text-[10px] font-black uppercase tracking-widest text-stone-500">Plaque d'exposition</div>
                         </div>
                      </motion.div>
                   </div>
                ))}

                {/* Exit Door */}
                {settings.disabilityType !== 'cognitif' && (
                  <div 
                    className="absolute right-[200px] top-1/4 translate-y-12 h-2/3 flex flex-col items-center cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleNextRoom(); }}
                  >
                     <motion.div 
                       animate={{ 
                         backgroundColor: settings.highContrast ? '#fff' : '#4b5563',
                         boxShadow: [
                           '0 0 10px rgba(0,0,0,0.2)',
                           '0 0 30px rgba(255,255,255,0.3)',
                           '0 0 10px rgba(0,0,0,0.2)',
                         ]
                       }}
                       transition={{ repeat: Infinity, duration: 2 }}
                       className="w-48 h-full rounded-t-full border-b-0 border-8 border-stone-800 flex items-center justify-center relative group"
                     >
                        <div className="absolute inset-4 rounded-t-full bg-stone-900 flex items-center justify-center">
                           <ChevronRight size={48} className="text-white animate-pulse" />
                        </div>
                        <div className="absolute -top-16 text-xs font-black uppercase tracking-[0.3em] text-kofi-blue whitespace-nowrap bg-white px-4 py-2 rounded-full shadow-lg border-2 border-kofi-blue/10">
                           Salle Suivante
                        </div>
                     </motion.div>
                  </div>
                )}
             </motion.div>
          </div>

          {/* Character Avatar */}
          <motion.div 
            className="absolute bottom-1/4 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
            animate={{ 
              scale: isWalking ? [1, 1.05, 1] : 1,
              y: isWalking ? [0, -10, 0] : 0,
              rotate: isWalking ? [0, 5, -5, 0] : 0
            }}
            transition={{ 
              repeat: isWalking ? Infinity : 0, 
              duration: 0.4
            }}
          >
             <div className="relative">
                {/* Character Silhouette */}
                <div className={`w-24 h-48 rounded-[32px] border-4 shadow-2xl transition-transform duration-300
                  ${settings.highContrast ? 'bg-white border-black' : 'bg-kofi-blue border-white'}
                  ${avatarDirection === 'left' ? '-scale-x-100' : ''}
                `}>
                   {/* Face details */}
                   <div className="absolute top-8 right-4 flex gap-2">
                      <div className={`w-2 h-2 rounded-full ${settings.highContrast ? 'bg-black' : 'bg-white'}`} />
                      <div className={`w-2 h-2 rounded-full ${settings.highContrast ? 'bg-black' : 'bg-white'}`} />
                   </div>
                   <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 w-8 h-12 rounded-full opacity-20 ${settings.highContrast ? 'bg-black' : 'bg-white'}`} />
                </div>
                
                {/* Walking particles effect */}
                {isWalking && (
                  <div className="absolute -bottom-4 left-0 right-0 flex justify-center gap-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <motion.div 
                        key={i}
                        animate={{ y: [0, -20], opacity: [0.5, 0], scale: [1, 0.5] }}
                        transition={{ repeat: Infinity, delay: i * 0.1, duration: 0.5 }}
                        className="w-2 h-2 bg-stone-400 rounded-full"
                      />
                    ))}
                  </div>
                )}
                
                {/* Label above avatar */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-md border-2 border-kofi-blue text-[10px] font-black text-kofi-blue whitespace-nowrap uppercase tracking-widest">
                   Vous
                </div>
             </div>
          </motion.div>
        </div>
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedArtwork && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArtwork(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`relative z-10 w-full max-w-5xl rounded-[48px] overflow-hidden border-8 border-white shadow-2xl flex flex-col md:flex-row
                ${settings.highContrast ? 'bg-black' : 'bg-white'}
              `}
            >
              <button 
                onClick={() => setSelectedArtwork(null)}
                className="absolute top-6 right-6 p-4 rounded-full bg-black/20 text-white hover:bg-black/40 transition-all z-20"
              >
                <X size={24} />
              </button>

              <div className="w-full md:w-2/3 h-[50vh] md:h-auto overflow-hidden">
                <img src={selectedArtwork.imageUrl} alt={selectedArtwork.title} className="w-full h-full object-contain bg-stone-100" />
              </div>

              <div className="w-full md:w-1/3 p-12 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-kofi-blue/10 text-[10px] font-black text-kofi-blue uppercase tracking-widest border border-kofi-blue/20">Artiste {selectedArtwork.artistDisability}</span>
                  </div>
                  <h2 className="text-4xl font-black text-kofi-blue serif mb-4">{selectedArtwork.title}</h2>
                  <p className="text-sm font-bold text-stone-500 mb-8 italic">Par {selectedArtwork.artistName}</p>
                  <div className="mb-6 space-y-2">
                    <div className="text-[10px] font-black uppercase text-stone-500 tracking-widest">Couleurs & Formes</div>
                    <p className="text-xs font-bold text-stone-500 bg-stone-50 p-3 rounded-xl border border-stone-100">
                      {selectedArtwork.colors}. {selectedArtwork.shapes}.
                    </p>
                  </div>
                  <p className="text-lg leading-relaxed font-medium text-stone-600 mb-8">{selectedArtwork.description}</p>
                </div>

                <div className="space-y-6">
                  <div className="text-4xl font-black text-berry-pink serif">{selectedArtwork.price}€</div>
                  <button 
                    onClick={() => { addToCart(selectedArtwork); setSelectedArtwork(null); }}
                    className={`w-full py-6 rounded-3xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-xl transition-all active:scale-95
                      ${settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-kofi-blue/30'}
                      ${settings.extraLargeButtons ? 'h-24 text-xl' : ''}
                    `}
                  >
                    <ShoppingCart size={24} />
                    Ajouter au panier
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(3px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(1px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .animate-shake {
          animation: shake 0.5s;
          animation-iteration-count: infinite;
        }
      `}</style>
    </div>
  );
};
