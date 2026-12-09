import React from 'react';
import { Star, ShoppingCart, Info, Filter, Heart } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useFavorites } from '../context/FavoritesContext';
import { motion } from 'motion/react';
import { Artwork } from '../types';

interface ArtworkCardProps {
  artwork: Artwork;
  view?: 'grid' | 'list';
  onViewDetails?: (id: string) => void;
  onAddToCart?: (artwork: Artwork) => void;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork, view = 'grid', onViewDetails, onAddToCart }) => {
  const { settings, announce, visualAlert, confirmAction } = useAccessibility();
  const { toggleFavorite, isFavorite } = useFavorites();
  const iconSize = settings.largeIcons ? 28 : 20;

  const isFavorited = isFavorite(artwork.id);

  const isList = view === 'list';

  const handleHover = () => {
    announce(`${artwork.title} par ${artwork.artistName}, prix ${artwork.price} euros.`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={isList ? {} : { y: -8 }}
      onMouseEnter={handleHover}
      className={`group overflow-hidden rounded-[40px] border-4 border-white shadow-xl hover:shadow-2xl transition-all duration-500 ${
        settings.highContrast ? 'bg-black border-white' : 'bg-white'
      } ${isList ? 'flex flex-row items-center p-2' : 'flex flex-col'}`}
    >
      <div className={`relative overflow-hidden rounded-[32px] ${
        isList ? 'w-48 h-48 flex-shrink-0' : 'aspect-[4/5] m-2'
      }`}>
        <img 
          src={artwork.imageUrl} 
          alt={artwork.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${
            settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-berry-pink/30'
          }`}>
             {artwork.artistDisability}
          </span>
        </div>
        
        <button 
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(artwork);
            announce(isFavorited ? `Supprimé de vos favoris : ${artwork.title}` : `Ajouté à vos favoris : ${artwork.title}`);
          }}
          className={`absolute top-4 right-4 p-3 rounded-2xl transition-all duration-300 z-[20] pointer-events-auto active:scale-90 ${
            isFavorited 
              ? (settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-lg shadow-berry-pink/30') 
              : (settings.highContrast ? 'bg-black text-white border-2 border-white' : 'bg-white/90 backdrop-blur-md text-stone-500 hover:text-berry-pink hover:scale-110')
          } ${settings.largeIcons ? 'scale-110' : ''}`}
          onMouseEnter={() => announce(isFavorited ? "Retirer des favoris" : "Ajouter aux favoris")}
          aria-pressed={isFavorited}
          aria-label={isFavorited ? `Retirer ${artwork.title} des favoris` : `Ajouter ${artwork.title} aux favoris`}
        >
          <Heart size={iconSize} fill={isFavorited ? 'currentColor' : 'none'} className={isFavorited ? 'animate-pulse' : ''} />
        </button>
        {!isList && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart?.(artwork);
            }}
            className={`absolute bottom-4 right-4 p-4 rounded-3xl translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 transition-all duration-500 ${
              settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-xl shadow-kofi-blue/40'
            } ${settings.largeIcons ? 'scale-125' : ''}
              ${settings.extraLargeButtons || settings.simplifiedUI ? 'min-h-[70px] min-w-[70px] flex items-center justify-center translate-y-0 opacity-100' : ''}
            `}
            onMouseEnter={() => announce(`Ajouter ${artwork.title} au panier`)}
            aria-label={`Ajouter ${artwork.title} au panier`}
          >
            <div className="flex items-center gap-2">
              <ShoppingCart size={iconSize} />
              {(settings.simplifiedUI || settings.extraLargeButtons) && <span className="text-[10px] font-black uppercase">Acheter</span>}
            </div>
          </button>
        )}
      </div>

      <div className={`flex-1 ${isList ? 'px-8 py-4' : 'p-7'}`}>
        <div className={`flex justify-between items-start ${isList ? 'mb-2' : 'mb-3'}`}>
          <div>
            <h3 className={`font-black serif text-kofi-blue ${settings.largeText ? (isList ? 'text-3xl' : 'text-2xl') : (isList ? 'text-2xl' : 'text-xl')} leading-tight mb-1`}>{artwork.title}</h3>
            <p className={`text-sm font-semibold font-sans ${settings.highContrast ? 'text-gray-300' : 'text-stone-500'}`}>par {artwork.artistName}</p>
          </div>
          <div className="flex flex-col items-end">
            <span className={`font-black serif text-berry-pink ${settings.largeText ? 'text-3xl' : 'text-2xl'}`}>
              {artwork.price}€
            </span>
          </div>
        </div>

        <div className={`flex items-center gap-1.5 ${isList ? 'mb-4' : 'mb-8'}`}>
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              size={isList ? 14 : 18} 
              className={i < Math.floor(artwork.rating) ? 'fill-sunny-yellow text-sunny-yellow' : 'text-stone-200'} 
            />
          ))}
          <span className="text-[11px] text-stone-500 ml-2 font-black uppercase tracking-widest">{artwork.reviewCount} avis</span>
          {isList && <span className="text-[11px] text-stone-500 ml-4 font-black uppercase tracking-widest border-l pl-4 border-stone-200">{artwork.style}</span>}
        </div>

        <div className={`flex gap-3 ${isList ? 'max-w-sm' : ''}`}>
           <button 
            onClick={() => {
              onViewDetails?.(artwork.id);
              announce(`Affichage des détails de ${artwork.title}.`);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-3xl text-sm font-black transition-all duration-300
              ${settings.extraLargeButtons ? 'min-h-[60px] text-lg' : ''}
              ${settings.highContrast 
                ? 'border-2 border-white hover:bg-white hover:text-black' 
                : 'bg-mint-bg text-kofi-blue hover:bg-kofi-blue hover:text-white shadow-inner'
            }`}
          >
            {settings.simplifiedUI && <Info size={settings.extraLargeButtons ? 24 : 18} />}
            Voir l'œuvre
          </button>
          
          {isList && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart?.(artwork);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-3xl text-sm font-black transition-all duration-300
                ${settings.highContrast ? 'bg-white text-black' : 'bg-sunny-yellow text-stone-900 shadow-lg shadow-sunny-yellow/20'}
              `}
            >
              <ShoppingCart size={18} />
              Acheter
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
