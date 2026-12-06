import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Artwork } from '../types';

interface FavoritesContextType {
  favorites: Artwork[];
  toggleFavorite: (artwork: Artwork) => void;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Artwork[]>(() => {
    const saved = localStorage.getItem('arthand_favorites');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse favorites", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('arthand_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = useCallback((artwork: Artwork) => {
    setFavorites(prev => {
      const exists = prev.find(item => String(item.id) === String(artwork.id));
      if (exists) {
        return prev.filter(item => String(item.id) !== String(artwork.id));
      }
      return [...prev, artwork];
    });
  }, []);

  const isFavorite = useCallback((id: string) => 
    favorites.some(item => String(item.id) === String(id)), [favorites]);

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const value = useMemo(() => ({
    favorites,
    toggleFavorite,
    isFavorite,
    clearFavorites
  }), [favorites, toggleFavorite, isFavorite, clearFavorites]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
