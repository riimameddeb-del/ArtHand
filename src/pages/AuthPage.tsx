import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { DisabilityType } from '../types';
import { User, Eye, EyeOff, Heart, Palette, Sparkles, Accessibility, Github } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'artist' | 'buyer'>('buyer');
  const [disability, setDisability] = useState<DisabilityType>('none');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const { login, register, signInWithGoogle, signInWithGithub, user } = useAuth();
  const { announce, visualAlert } = useAccessibility();
  const navigate = useNavigate();

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      if (user.role === 'artist') navigate('/artist/dashboard');
      else navigate('/');
    }
  }, [user, navigate]);

  const handleHover = (text: string) => {
    announce(text);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        announce("Connexion réussie");
        visualAlert('success');
        // Redirection is handled by the useEffect above
      } else {
        await register({ email, password, role, disabilityType: disability });
        setSuccessMessage("Compte créé avec succès ! Connectez-vous maintenant.");
        announce("Inscription réussie. Veuillez vous connecter.");
        visualAlert('success');
        setIsLogin(true); // Redirection to login form as requested
        setPassword('');
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue");
      announce(`Erreur : ${err.message}`);
      visualAlert('error');
    } finally {
      setIsLoading(false);
    }
  };

  const disabilityOptions: { id: DisabilityType; label: string; icon: string }[] = [
    { id: 'sourd', label: 'Sourd / Malentendant', icon: '👂' },
    { id: 'aveugle', label: 'Aveugle / Malvoyant', icon: '👁️' },
    { id: 'moteur', label: 'Handicap Moteur', icon: '♿' },
    { id: 'cognitif', label: 'Handicap Cognitif', icon: '🧠' },
    { id: 'autre', label: 'Autre', icon: '✨' },
  ];

  return (
    <div className="min-h-screen bg-mint-bg flex items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
      <div className="max-w-md w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] shadow-2xl p-10 border-4 border-white relative overflow-hidden"
        >
          {/* Decorative shapes */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-sunny-yellow/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-kofi-blue/20 rounded-full blur-3xl"></div>

          <div className="flex flex-col items-center mb-10 text-center relative z-10">
            <div 
              onMouseEnter={() => handleHover("Logo Art Hand")}
              className="w-20 h-20 bg-berry-pink rounded-3xl flex items-center justify-center shadow-xl shadow-berry-pink/30 mb-6 rotate-3"
            >
              <Sparkles className="text-white" size={40} />
            </div>
            <h1 className="text-4xl font-black serif text-kofi-blue tracking-tight mb-2">ArtHand</h1>
            <p className="text-stone-500 font-medium italic">Explorez l'art sans limites.</p>
          </div>

          <div className="flex p-1.5 bg-mint-bg/50 rounded-full mb-10 border-2 border-white shadow-inner">
            <button 
              onClick={() => {
                setIsLogin(true);
                handleHover("Passer à l'onglet connexion");
              }}
              onMouseEnter={() => handleHover("Onglet Connexion")}
              className={`flex-1 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all ${isLogin ? 'bg-kofi-blue text-white shadow-lg' : 'text-stone-500'}`}
            >
              Connexion
            </button>
            <button 
              onClick={() => {
                setIsLogin(false);
                handleHover("Passer à l'onglet inscription");
              }}
              onMouseEnter={() => handleHover("Onglet Inscription")}
              className={`flex-1 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all ${!isLogin ? 'bg-berry-pink text-white shadow-lg' : 'text-stone-500'}`}
            >
              Inscription
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8 p-4 rounded-2xl bg-red-50 border-2 border-red-100 text-red-500 text-xs font-black uppercase tracking-tight flex items-center gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0">!</div>
              {error}
            </motion.div>
          )}

          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8 p-4 rounded-2xl bg-green-50 border-2 border-green-100 text-green-800 text-xs font-black uppercase tracking-tight flex items-center gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0">✓</div>
              {successMessage}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-stone-500 mb-3 ml-1">Email</label>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onMouseEnter={() => handleHover("Entrez votre email")}
                placeholder="marc@arthand.com"
                className="w-full px-6 py-4 rounded-3xl bg-mint-bg/50 border-2 border-white focus:border-kofi-blue/30 focus:bg-white outline-none transition-all font-medium text-stone-800"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-stone-500 mb-3 ml-1">Mot de passe</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onMouseEnter={() => handleHover("Entrez votre mot de passe")}
                  placeholder="••••••••"
                  className="w-full px-6 py-4 rounded-3xl bg-mint-bg/50 border-2 border-white focus:border-kofi-blue/30 focus:bg-white outline-none transition-all font-medium text-stone-800"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-kofi-blue transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-xs font-black uppercase tracking-[0.2em] text-stone-500 mb-4 ml-1 flex items-center gap-2">
                    <User size={14} className="text-berry-pink" /> Je suis un
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('buyer');
                        setDisability('none'); // Acheteur : interface standard (cahier des charges)
                        handleHover("Sélectionné : Acheteur");
                      }}
                      onMouseEnter={() => handleHover("Choisir Acheteur")}
                      className={`py-4 rounded-2xl border-2 font-bold transition-all text-sm ${role === 'buyer' ? 'bg-kofi-blue/10 border-kofi-blue text-kofi-blue' : 'bg-white border-stone-100 text-stone-500'}`}
                    >
                      Acheteur
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRole('artist');
                        setDisability('autre'); // L'artiste choisit ensuite son profil
                        handleHover("Sélectionné : Artiste. Veuillez choisir votre type d'accessibilité.");
                      }}
                      onMouseEnter={() => handleHover("Choisir Artiste")}
                      className={`py-4 rounded-2xl border-2 font-bold transition-all text-sm ${role === 'artist' ? 'bg-berry-pink/10 border-berry-pink text-berry-pink' : 'bg-white border-stone-100 text-stone-500'}`}
                    >
                      Artiste
                    </button>
                  </div>
                </div>

                {/* Seul l'artiste choisit son profil à l'inscription ; l'acheteur a l'interface standard
                    (il peut toujours utiliser le menu d'accessibilité ⚙️). */}
                {role === 'artist' && (
                  <div>
                    <label className="block text-xs font-black uppercase tracking-[0.2em] text-stone-500 mb-1 ml-1 flex items-center gap-2">
                      <Accessibility size={14} className="text-sunny-yellow" /> Accessibilité
                    </label>
                    <p className="text-xs text-stone-500 mb-4 ml-1">L'interface s'adaptera à votre profil. Vous pourrez le modifier dans votre profil.</p>
                    <div className="grid grid-cols-1 gap-2">
                      {disabilityOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setDisability(opt.id);
                            handleHover(`Accessibilité choisie : ${opt.label}`);
                          }}
                          onMouseEnter={() => handleHover(`Choisir mode ${opt.label}`)}
                          className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl border-2 transition-all ${disability === opt.id ? 'bg-sunny-yellow/10 border-sunny-yellow text-stone-800' : 'bg-white border-stone-100 text-stone-500'}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{opt.icon}</span>
                            <span className="text-sm font-bold">{opt.label}</span>
                          </div>
                          {disability === opt.id && <div className="w-2 h-2 rounded-full bg-sunny-yellow"></div>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              onMouseEnter={() => handleHover(isLogin ? "Se connecter avec email" : "Créer mon compte avec email")}
              className={`w-full py-5 rounded-[32px] font-black text-white uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 ${isLogin ? 'bg-kofi-blue shadow-kofi-blue/30' : 'bg-berry-pink shadow-berry-pink/30'}`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Chargement...
                </>
              ) : (
                isLogin ? 'Se connecter' : 'Créer mon compte'
              )}
            </button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-stone-100"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase font-black tracking-widest px-4 bg-white text-stone-300">
                Ou continuer avec
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => {
                  handleHover("Connexion avec Google");
                  signInWithGoogle(role, disability);
                }}
                onMouseEnter={() => handleHover("Se connecter avec Google")}
                className="flex items-center justify-center gap-3 py-4 rounded-2xl border-2 border-stone-100 bg-white hover:bg-stone-50 hover:border-kofi-blue/30 transition-all font-bold text-stone-600"
              >
                <span className="text-xl font-black text-blue-500">G</span>
                <span className="text-sm">Google</span>
              </button>
              <button 
                type="button"
                onClick={() => {
                  handleHover("Connexion avec GitHub");
                  signInWithGithub(role, disability);
                }}
                onMouseEnter={() => handleHover("Se connecter avec GitHub")}
                className="flex items-center justify-center gap-3 py-4 rounded-2xl border-2 border-stone-100 bg-white hover:bg-stone-50 hover:border-kofi-blue/30 transition-all font-bold text-stone-600"
              >
                <Github size={20} className="text-stone-900" />
                <span className="text-sm">GitHub</span>
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-xs font-bold text-stone-500 uppercase tracking-widest">
            {isLogin ? "Pas encore de compte ? " : "Déjà inscrit ? "}
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                handleHover(isLogin ? "Vers l'inscription" : "Vers la connexion");
              }}
              onMouseEnter={() => handleHover(isLogin ? "Aller à l'inscription" : "Aller à la connexion")}
              className="text-kofi-blue underline underline-offset-4"
            >
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
