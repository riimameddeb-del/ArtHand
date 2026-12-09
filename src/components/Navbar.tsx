import React, { useState } from 'react';
import { ShoppingCart, User, Search, Settings, Check, Package, Heart, LayoutDashboard, LogOut, Landmark } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { DisabilityType } from '../types';
import { useSearch } from '../context/SearchContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { CartOverlay } from './CartOverlay';
import { FavoritesOverlay } from './FavoritesOverlay';

export const Navbar: React.FC = () => {
  const { settings, setDisabilityMode, updateSettings, announce, setVocalGuidance } = useAccessibility();
  const { searchQuery, setSearchQuery } = useSearch();
  const { login, logout, user } = useAuth();
  const { items } = useCart();
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  
  const iconSize = settings.largeIcons ? 32 : 24;

  const handleHover = (text: string) => {
    announce(text);
  };

  const disabilityOptions: { id: DisabilityType, label: string }[] = [
    { id: 'none', label: 'Standard' },
    { id: 'sourd', label: 'Sourd' },
    { id: 'aveugle', label: 'Aveugle' },
    { id: 'moteur', label: 'Moteur' },
    { id: 'cognitif', label: 'Cognitif' }
  ];

  return (
    <nav className={`sticky top-0 z-50 px-4 sm:px-6 py-3 sm:py-4 ${settings.highContrast ? 'bg-black border-white' : 'bg-white/80 border-b-4 border-white backdrop-blur-xl shadow-lg shadow-[#00000005]'}`}>
      {/* Sur téléphone, les icônes passent sous le logo au lieu de sortir de l'écran */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          onMouseEnter={() => handleHover("Art Hand, Accueil")}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-lg shadow-berry-pink/30'}`}>
            <span className="font-bold text-lg">AH</span>
          </div>
          <span className={`text-2xl font-black tracking-tight serif ${settings.simplifiedUI ? 'uppercase' : ''} text-kofi-blue`}>ArtHand</span>
        </motion.div>

        {!settings.simplifiedUI && (
          <div className="hidden lg:flex flex-1 max-w-md mx-12">
            <div className={`relative w-full ${settings.highContrast ? 'border-2 border-white' : ''} rounded-full flex items-center px-6 py-3 bg-mint-bg/50 border-2 border-white focus-within:bg-white focus-within:shadow-xl transition-all duration-300`}>
              <Search size={20} className="text-kofi-blue/60" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => handleHover("Zone de recherche")}
                placeholder="Chercher de l'inspiration..." 
                className="bg-transparent border-none outline-none ml-3 w-full text-sm text-stone-900 font-sans font-medium"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-4 w-full sm:w-auto">
          <div className="relative group">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              onMouseEnter={() => handleHover("Paramètres d'accessibilité")}
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 sm:p-3.5 rounded-2xl ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-sunny-yellow/10 bg-white shadow-md border-2 border-white text-sunny-yellow'} ring-4 ring-sunny-yellow/20`}
              aria-label="Accessibilité"
              title="Accessibilité"
            >
              <Settings size={iconSize} />
            </motion.button>
            
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className={`absolute left-0 sm:left-auto sm:right-0 mt-4 w-64 p-3 rounded-[32px] shadow-2xl z-50 border-4 border-white ${
                    settings.highContrast ? 'bg-black border-white' : 'bg-white'
                  }`}
                >
                  <button
                    onClick={() => {
                       updateSettings({ 
                         highContrast: true, 
                         darkMode: false,
                         largeIcons: true, 
                         extraLargeButtons: true,
                         largeText: true,
                         vocalGuidance: true,
                         hasConfiguredVocal: true
                       });
                       announce("Mode Accessibilité Maximale activé.");
                    }}
                    className="w-full bg-sunny-yellow text-stone-900 p-4 rounded-2xl font-black uppercase text-[10px] tracking-widest mb-3 shadow-lg shadow-sunny-yellow/20"
                  >
                    🚀 Mode Universel (Max)
                  </button>

                  <p className={`text-[10px] font-black uppercase tracking-widest px-3 mb-1 ${settings.highContrast ? 'text-white' : 'text-stone-500'}`}>Profil d'accessibilité</p>
                  <div className="space-y-1">
                    {disabilityOptions.map(opt => (
                    <button
                      key={opt.id}
                      onMouseEnter={() => handleHover(`Mode ${opt.label}`)}
                      onClick={() => {
                        setDisabilityMode(opt.id);
                        setShowSettings(false);
                      }}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 ${
                        settings.disabilityType === opt.id 
                        ? (settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-lg shadow-kofi-blue/30 font-bold') 
                        : (settings.highContrast ? 'hover:bg-white/10' : 'hover:bg-mint-bg text-stone-600')
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-sans font-bold">{opt.label}</span>
                      {settings.disabilityType === opt.id && <Check size={16} />}
                    </button>
                  ))}
                  </div>

                  <div className="mt-3 pt-3 border-t-2 border-stone-100 flex flex-col gap-2">
                    <p className={`text-[10px] font-black uppercase tracking-widest px-3 ${settings.highContrast ? 'text-white' : 'text-stone-500'}`}>Thème</p>
                    <button
                      onMouseEnter={() => handleHover(`Passer en mode ${settings.darkMode ? 'clair' : 'sombre'}`)}
                      onClick={() => updateSettings({ darkMode: !settings.darkMode, highContrast: false })}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 ${
                        settings.darkMode && !settings.highContrast
                        ? (settings.highContrast ? 'bg-white text-black' : 'bg-stone-900 text-white shadow-lg shadow-black/20') 
                        : 'hover:bg-mint-bg text-stone-600'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-sans font-bold">Mode Sombre</span>
                      <div className={`w-8 h-4 rounded-full relative transition-colors ${settings.darkMode && !settings.highContrast ? 'bg-sunny-yellow' : 'bg-stone-200'}`}>
                         <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${settings.darkMode && !settings.highContrast ? 'right-0.5' : 'left-0.5'}`} />
                      </div>
                    </button>

                    <button
                      onMouseEnter={() => handleHover(`Activer le Contraste Élevé`)}
                      onClick={() => updateSettings({ highContrast: !settings.highContrast, darkMode: false })}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 ${
                        settings.highContrast 
                        ? 'bg-black text-white outline outline-2 outline-white' 
                        : 'hover:bg-mint-bg text-stone-600'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-sans font-bold">Haut Contraste</span>
                      {settings.highContrast && <Check size={16} />}
                    </button>
                  </div>

                  {/* L'assistant vocal est proposé à tous, mais activé automatiquement seulement pour le profil Aveugle */}
                  {settings.disabilityType !== 'sourd' ? (
                    <div className="mt-2 pt-2 border-t-2 border-stone-100">
                      <button
                        onMouseEnter={() => announce("Voulez-vous activer ou désactiver l'assistant vocal ?")}
                        onClick={() => setVocalGuidance(!settings.vocalGuidance)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 ${
                          settings.vocalGuidance 
                          ? 'bg-berry-pink text-white shadow-lg' 
                          : 'hover:bg-mint-bg text-stone-600'
                        }`}
                      >
                        <span className="text-xs uppercase tracking-widest font-sans font-bold">
                          {settings.vocalGuidance ? 'Assistant vocal : activé' : 'Assistant vocal : désactivé'}
                        </span>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${settings.vocalGuidance ? 'bg-white/30' : 'bg-stone-200'}`}>
                           <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${settings.vocalGuidance ? 'right-0.5' : 'left-0.5'}`} />
                        </div>
                      </button>
                    </div>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button 
            whileHover={{ scale: 1.1 }}
            onMouseEnter={() => handleHover("Le Musée Virtuel ArtHand")}
            onClick={() => navigate('/museum')}
            className={`p-2.5 sm:p-3.5 rounded-2xl relative ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-kofi-blue/10 bg-white shadow-md border-2 border-white text-kofi-blue'}`}
            aria-label="Musée Virtuel"
            title="Musée virtuel"
          >
            <Landmark size={iconSize} />
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.1 }}
            onMouseEnter={() => handleHover("Vos Favoris")}
            onClick={() => setShowFavorites(true)}
            className={`p-2.5 sm:p-3.5 rounded-2xl relative ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-berry-pink/10 bg-white shadow-md border-2 border-white text-berry-pink'}`}
            aria-label={favorites.length > 0 ? `Favoris ${favorites.length}` : 'Favoris'}
            title="Favoris"
          >
            <Heart size={iconSize} fill={favorites.length > 0 ? 'currentColor' : 'none'} />
            {favorites.length > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-sunny-yellow text-stone-900 text-xs flex items-center justify-center rounded-full font-bold shadow-lg shadow-sunny-yellow/30 animate-bounce">
                {favorites.length}
              </span>
            )}
          </motion.button>

          <FavoritesOverlay isOpen={showFavorites} onClose={() => setShowFavorites(false)} />

          <motion.button 
            whileHover={{ scale: 1.1 }}
            onMouseEnter={() => handleHover("Panier")}
            onClick={() => setShowCart(true)}
            className={`p-2.5 sm:p-3.5 rounded-2xl relative ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-berry-pink/10 bg-white shadow-md border-2 border-white text-berry-pink'}`}
            aria-label={items.length > 0 ? `Panier ${items.length}` : 'Panier'}
            title="Panier"
          >
            <ShoppingCart size={iconSize} />
            {items.length > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-berry-pink text-white text-xs flex items-center justify-center rounded-full font-bold shadow-lg shadow-berry-pink/30">
                {items.length}
              </span>
            )}
          </motion.button>
          
          <CartOverlay isOpen={showCart} onClose={() => setShowCart(false)} />
          
          {user && (
            <motion.button 
              whileHover={{ scale: 1.1 }}
              onMouseEnter={() => handleHover("Mes Commandes")}
              onClick={() => navigate('/history')}
              className={`p-2.5 sm:p-3.5 rounded-2xl ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-kofi-blue/10 bg-white shadow-md border-2 border-white text-kofi-blue'}`}
              aria-label="Historique"
              title="Mes commandes"
            >
              <Package size={iconSize} />
            </motion.button>
          )}

          {user?.role === 'artist' && (
            <motion.button 
              whileHover={{ scale: 1.1 }}
              onMouseEnter={() => handleHover("Espace Artiste")}
              onClick={() => navigate('/artist/dashboard')}
              className={`p-2.5 sm:p-3.5 rounded-2xl ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-kofi-blue/10 bg-white shadow-md border-2 border-white text-kofi-blue'}`}
              aria-label="Espace Artiste"
              title="Espace artiste"
            >
              <LayoutDashboard size={iconSize} />
            </motion.button>
          )}

          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={() => handleHover(user ? "Mon Profil" : "Se connecter")}
            onClick={() => {
              if (user) {
                navigate('/profile');
              } else {
                navigate('/auth');
              }
            }}
            className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl flex items-center gap-2 ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-xl shadow-kofi-blue/20 font-bold'}`}
            aria-label="Profil"
          >
            <User size={iconSize} />
            <span className="hidden md:block text-sm">{user ? 'Profil' : 'Connexion'}</span>
          </motion.button>

          {user && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => handleHover("Se déconnecter")}
              onClick={() => {
                logout();
                navigate('/');
              }}
              className={`p-2.5 sm:p-3.5 rounded-2xl ${settings.largeIcons ? 'scale-125' : ''} ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-red-50 text-red-500 border-2 border-white bg-white shadow-md'}`}
              aria-label="Déconnexion"
              title="Se déconnecter"
            >
              <LogOut size={iconSize} />
            </motion.button>
          )}
        </div>
      </div>
    </nav>
  );
};
