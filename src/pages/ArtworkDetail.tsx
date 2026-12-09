import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAccessibility } from '../context/AccessibilityContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { motion } from 'motion/react';
import { ArrowLeft, ShoppingCart, Star, Heart, Share2, Info, ChevronRight } from 'lucide-react';
import { Artwork } from '../types';

export const ArtworkDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { settings, announce, visualAlert } = useAccessibility();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArtwork = async () => {
      try {
        const response = await fetch(`/api/artworks/${id}`);
        if (response.ok) {
          const data = await response.json();
          setArtwork({ ...data, id: data._id });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchArtwork();
  }, [id]);

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-8 border-t-kofi-blue border-stone-100 rounded-full animate-spin" />
          <p className="font-black uppercase tracking-widest text-stone-500">Chargement de l'univers...</p>
        </div>
      </div>
    );
  }

  if (!artwork) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-center ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
        <h2 className="text-4xl font-black mb-8 text-berry-pink uppercase serif">Œuvre introuvable</h2>
        <button onClick={() => navigate('/')} className="bg-kofi-blue text-white px-12 py-6 rounded-[40px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">Retour au catalogue</button>
      </div>
    );
  }

  const isFavorited = artwork ? isFavorite(artwork.id) : false;

  const handleToggleFavorite = () => {
    if (artwork) {
      toggleFavorite(artwork);
      announce(isFavorited ? `${artwork.title} retiré de vos favoris` : `${artwork.title} ajouté à vos favoris`);
    }
  };

  const handleAddToCart = () => {
    addToCart(artwork); // le panier affiche déjà la notification et l'annonce vocale
  };

  return (
    <div className={`min-h-screen pb-24 ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 py-12">
        <button 
          onClick={() => navigate(-1)}
          onMouseEnter={() => announce("Retour au catalogue")}
          className="flex items-center gap-3 text-stone-500 font-black tracking-widest mb-16 hover:text-berry-pink transition-all group"
        >
          <div className="p-3 bg-white rounded-full shadow-lg group-hover:bg-berry-pink group-hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </div>
          RETOUR CATALOGUE
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: Image Section */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-[60px] overflow-hidden border-8 border-white shadow-2xl relative group"
          >
            <img 
              src={artwork.imageUrl} 
              alt={artwork.title} 
              className="w-full h-full object-cover aspect-square transition-transform duration-1000 group-hover:scale-110"
            />
            {artwork.artistDisability && (
              <div className="absolute top-8 left-8">
                <span className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-[0.3em] shadow-2xl ${
                  settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-berry-pink/40'
                }`}>
                  {artwork.artistDisability}
                </span>
              </div>
            )}
          </motion.div>

          {/* Right: Info Section */}
          <div className="space-y-10">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="h-1 w-20 bg-sunny-yellow rounded-full" />
                <span className="text-xs font-black uppercase tracking-[0.4em] text-stone-500">Creation Originale</span>
              </div>
              <h1 className="text-6xl font-black text-stone-900 tracking-tighter serif italic leading-[0.9] mb-4 uppercase">
                {artwork.title}
              </h1>
              <p className="text-2xl font-bold text-kofi-blue">par {artwork.artistName}</p>
            </div>

            <div className="flex items-center gap-6">
              <span className={`text-5xl font-black serif ${settings.highContrast ? 'text-white' : 'text-berry-pink'}`}>
                {artwork.price}€
              </span>
              <div className="h-10 w-px bg-stone-200" />
              <div className="flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={24} 
                    className={i < Math.floor(artwork.rating || 5) ? 'fill-sunny-yellow text-sunny-yellow' : 'text-stone-200'} 
                  />
                ))}
                <span className="text-sm font-black text-stone-300 ml-2 uppercase">({artwork.reviewCount || 0} avis)</span>
              </div>
            </div>

            <div className={`p-8 rounded-[40px] border-4 ${settings.highContrast ? 'bg-stone-900 border-white/10' : 'bg-white border-white shadow-xl'}`}>
              <h3 className="text-sm font-black uppercase tracking-widest text-stone-500 mb-6 flex items-center gap-2">
                <Info size={16} /> L'histoire de l'œuvre
              </h3>
              <p className="text-lg font-medium text-stone-600 leading-relaxed mb-8">
                {artwork.description || "Cette œuvre unique exprime une vision du monde profonde et sensible. Chaque trait et chaque couleur racontent une histoire de résilience et de beauté pure."}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <div className="bg-stone-50 px-6 py-3 rounded-2xl flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-stone-500 tracking-widest">Style</span>
                  <span className="font-bold text-stone-900">{artwork.style || 'Abstrait'}</span>
                </div>
                <div className="bg-stone-50 px-6 py-3 rounded-2xl flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-stone-500 tracking-widest">Technique</span>
                  <span className="font-bold text-stone-900">{artwork.technique || 'Peinture'}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-6">
              <button 
                onClick={handleAddToCart}
                onMouseEnter={() => announce("Ajouter l'œuvre au panier")}
                className={`flex-[2] py-8 rounded-[40px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl transition-all active:scale-95 ${
                  settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-kofi-blue/30'
                } ${settings.extraLargeButtons ? 'text-2xl h-32' : 'text-xl'}`}
              >
                <ShoppingCart size={32} />
                Ajouter au Panier
              </button>
              <button 
                onClick={handleToggleFavorite}
                aria-label={isFavorited ? "Retirer des favoris" : "Ajouter aux favoris"}
                aria-pressed={isFavorited}
                onMouseEnter={() => announce(isFavorited ? "Retirer des favoris" : "Ajouter aux favoris")}
                className={`flex-1 py-8 rounded-[40px] font-black uppercase flex items-center justify-center gap-4 transition-all border-4 active:scale-95 ${
                  isFavorited 
                    ? (settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink border-berry-pink text-white shadow-lg shadow-berry-pink/30')
                    : (settings.highContrast 
                        ? 'border-white text-white hover:bg-white hover:text-black' 
                        : 'bg-white border-stone-100 text-stone-500 hover:text-berry-pink shadow-xl')
                } ${settings.extraLargeButtons ? 'h-32' : ''}`}
              >
                <Heart size={32} fill={isFavorited ? 'currentColor' : 'none'} className={isFavorited ? 'animate-pulse' : ''} />
              </button>
            </div>

            <div className="pt-10 flex items-center justify-between border-t border-stone-100">
               <div className="flex items-center gap-4 max-w-xs">
                  <div className="w-12 h-12 bg-sunny-yellow/10 rounded-2xl flex items-center justify-center text-sunny-yellow">
                    <Star size={24} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-500 leading-relaxed">
                    Artiste certifié par le programme Inclusion ArtHand
                  </p>
               </div>
               <button className="text-stone-500 hover:text-kofi-blue transition-colors" aria-label="Partager l'œuvre" title="Partager">
                  <Share2 size={24} />
               </button>
            </div>
          </div>
        </div>

        {/* Section related artist / other works could go here */}
      </main>
    </div>
  );
};
