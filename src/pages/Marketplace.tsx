import React, { useState, useMemo } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { ArtworkCard } from '../components/ArtworkCard';
import { Artwork } from '../types';
import { useAccessibility } from '../context/AccessibilityContext';
import { useSearch } from '../context/SearchContext';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, List as ListIcon, SlidersHorizontal, X, Maximize2, ArrowRight } from 'lucide-react';

// Component state
export const Marketplace: React.FC = () => {
  const { settings } = useAccessibility();
  const { searchQuery } = useSearch();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [filters, setFilters] = useState({
    disability: [] as any[],
    styles: [] as string[],
    techniques: [] as string[],
    priceRange: [0, 5000] as [number, number]
  });

  React.useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const response = await fetch('/api/artworks');
        if (response.ok) {
          const data = await response.json();
          setArtworks(data.map((a: any) => ({ ...a, id: a._id })));
        }
      } catch (err) {
        console.error("Fetch artworks error:", err);
      }
    };
    fetchArtworks();
  }, []);

  const filteredArtworks = useMemo(() => {
    return artworks.filter(art => {
      const matchSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.artistName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDisability = filters.disability.length === 0 || filters.disability.includes(art.artistDisability.toLowerCase());
      const matchStyle = filters.styles.length === 0 || (art.style && filters.styles.includes(art.style));
      const matchPrice = art.price <= filters.priceRange[1];
      return matchSearch && matchDisability && matchStyle && matchPrice;
    });
  }, [artworks, filters, searchQuery]);

  return (
    <div className={`min-h-screen ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-20">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-20">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-6">
               <span className="bg-sunny-yellow text-stone-900 text-[11px] px-5 py-2 rounded-full uppercase font-black tracking-[0.2em] shadow-lg shadow-sunny-yellow/20">Art Sans Limites</span>
               <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse"></div>
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase serif text-kofi-blue leading-[0.9]">Découvrir</h1>
            <p className={`text-xl font-medium ${settings.highContrast ? 'text-gray-400' : 'text-stone-500'} mb-10`}>
              Des créations pleines de vie, nées de perspectives uniques. Soutenez l'art inclusif avec passion.
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/museum')}
              className={`group relative overflow-hidden flex items-center gap-6 p-8 rounded-[40px] transition-all
                ${settings.highContrast ? 'bg-white text-black border-4 border-white' : 'bg-kofi-blue text-white shadow-2xl shadow-kofi-blue/30 hover:shadow-kofi-blue/50'}
                ${settings.extraLargeButtons ? 'p-12' : ''}
              `}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="bg-white/20 p-4 rounded-3xl group-hover:rotate-12 transition-transform">
                <Maximize2 size={32} className="text-white" />
              </div>
              <div className="text-left">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-1 opacity-70">Expérience Interactive</div>
                <div className="text-2xl font-black serif uppercase tracking-tight">Le Musée Virtuel ArtHand</div>
              </div>
              <ArrowRight size={24} className="ml-auto group-hover:translate-x-2 transition-transform" />
            </motion.button>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className={`lg:hidden flex items-center gap-3 px-10 py-5 rounded-3xl bg-berry-pink text-white font-black shadow-xl shadow-berry-pink/30 hover:scale-105 active:scale-95 transition-all
                ${settings.extraLargeButtons ? 'min-w-[80px] min-h-[80px] text-xl' : ''}
              `}
            >
              <SlidersHorizontal size={22} />
              Filtres
            </button>
            <div className={`hidden md:flex p-1 rounded-[32px] ${settings.highContrast ? 'bg-white border-4 border-white' : 'bg-white shadow-xl shadow-stone-200/50 border-4 border-white'}`}>
              <button 
                onClick={() => setView('grid')}
                aria-label="Affichage en grille"
                aria-pressed={view === 'grid'}
                className={`p-3.5 rounded-2xl transition-all duration-300 ${
                  view === 'grid' 
                    ? (settings.highContrast ? 'bg-black text-white' : 'bg-kofi-blue text-white shadow-lg') 
                    : (settings.highContrast ? 'text-black hover:bg-stone-100' : 'text-stone-300 hover:text-kofi-blue')
                }`}
              >
                <LayoutGrid size={24} />
              </button>
              <button 
                onClick={() => setView('list')}
                aria-label="Affichage en liste"
                aria-pressed={view === 'list'}
                className={`p-3.5 rounded-2xl transition-all duration-300 ${
                  view === 'list' 
                    ? (settings.highContrast ? 'bg-black text-white' : 'bg-kofi-blue text-white shadow-lg') 
                    : (settings.highContrast ? 'text-black hover:bg-stone-100' : 'text-stone-300 hover:text-kofi-blue')
                }`}
              >
                <ListIcon size={24} />
              </button>
            </div>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row gap-12">
          <div className="hidden lg:block">
            <Sidebar filters={filters} setFilters={setFilters} />
          </div>

          <div className="flex-1">
            <AnimatePresence mode="popLayout">
              <motion.div 
                layout
                className={`grid gap-8 
                  ${view === 'grid' 
                    ? (settings.simplifiedUI ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3') 
                    : 'grid-cols-1'
                  }`}
              >
                {filteredArtworks.map((artwork) => (
                  <ArtworkCard 
                    key={artwork.id} 
                    artwork={artwork} 
                    view={view}
                    onViewDetails={(id) => navigate(`/artwork/${id}`)}
                    onAddToCart={addToCart}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            {filteredArtworks.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 text-center"
              >
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-xl">
                  <X size={48} className="text-berry-pink" />
                </div>
                <h3 className="text-3xl font-black mb-4 serif text-kofi-blue">Oups ! Rien ici...</h3>
                <p className="text-stone-500 font-medium text-lg">Aucune création ne correspond à vos envies actuelles.<br/>Essayez d'autres filtres !</p>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filters Overlay */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 h-[80vh] bg-white rounded-t-[40px] z-[70] p-6 lg:hidden"
            >
              <div className="w-12 h-1.5 bg-stone-200 rounded-full mx-auto mb-8" />
              <Sidebar filters={filters} setFilters={setFilters} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
