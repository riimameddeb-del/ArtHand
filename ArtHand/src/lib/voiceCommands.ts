/**
 * Analyse des commandes vocales d'ArtHand.
 * Fonctions pures (sans dépendance au navigateur) pour pouvoir être testées avec Jest.
 */

export type VoiceAction =
  | { type: 'navigate'; path: string; message: string }
  | { type: 'back'; message: string }
  | { type: 'logout'; message: string }
  | { type: 'help'; message: string }
  | { type: 'stop' }
  | { type: 'denied'; message: string }
  | { type: 'unknown'; message: string };

export type UserRole = 'artist' | 'buyer' | undefined;

/** Met en minuscules et retire les accents : « Musée » → « musee ». */
export const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const has = (text: string, words: string[]) => words.some(w => text.includes(w));

export const HELP_MESSAGE =
  "Vous pouvez dire : catalogue, musée, panier, mes commandes, mon profil, retour, ou déconnexion. " +
  "Si vous êtes artiste : je veux vendre une œuvre, mes œuvres, ou tableau de bord. " +
  "Dites stop pour arrêter la lecture.";

/**
 * Transforme une phrase prononcée en action.
 * L'ordre des tests compte : les expressions les plus précises sont testées en premier
 * (ex. « mes commandes » avant « commander », « mes œuvres » avant « œuvres »).
 */
export const parseVoiceCommand = (spoken: string, role: UserRole): VoiceAction => {
  const t = normalize(spoken);

  if (!t) return { type: 'unknown', message: "Je n'ai pas compris. Dites aide pour connaître les commandes." };

  if (has(t, ['stop', 'silence', 'tais-toi', 'tais toi', 'arrete de parler'])) return { type: 'stop' };

  if (has(t, ['aide', 'que puis-je dire', 'que puis je dire', 'quelles commandes', 'commandes disponibles'])) {
    return { type: 'help', message: HELP_MESSAGE };
  }

  if (has(t, ['deconnexion', 'deconnecter', 'deconnecte'])) {
    return { type: 'logout', message: 'Déconnexion. À bientôt sur ArtHand.' };
  }

  if (has(t, ['retour', 'page precedente', 'revenir'])) {
    return { type: 'back', message: 'Retour à la page précédente.' };
  }

  // Espace artiste : publier une œuvre
  if (has(t, ['vendre', 'publier', 'nouvelle oeuvre', 'ajouter une oeuvre', 'mettre en vente'])) {
    if (role !== 'artist') {
      return { type: 'denied', message: 'La publication d’œuvres est réservée aux comptes artistes.' };
    }
    return { type: 'navigate', path: '/artist/dashboard?tab=publish', message: 'Ouverture du formulaire de nouvelle création.' };
  }

  if (has(t, ['mes oeuvres', 'mon catalogue', 'mes creations'])) {
    if (role !== 'artist') {
      return { type: 'denied', message: 'Cet espace est réservé aux comptes artistes.' };
    }
    return { type: 'navigate', path: '/artist/dashboard?tab=my-works', message: 'Voici vos œuvres.' };
  }

  if (has(t, ['tableau de bord', 'espace artiste', 'mes ventes', 'statistiques'])) {
    if (role !== 'artist') {
      return { type: 'denied', message: 'Cet espace est réservé aux comptes artistes.' };
    }
    return { type: 'navigate', path: '/artist/dashboard', message: 'Ouverture de votre espace artiste.' };
  }

  if (has(t, ['mes commandes', 'historique', 'mes achats'])) {
    return { type: 'navigate', path: '/history', message: 'Voici l’historique de vos commandes.' };
  }

  if (has(t, ['panier', 'payer', 'paiement', 'commander'])) {
    return { type: 'navigate', path: '/checkout', message: 'Ouverture de votre panier.' };
  }

  if (has(t, ['musee', 'galerie', 'exposition', 'visite'])) {
    return { type: 'navigate', path: '/museum', message: 'Bienvenue dans le musée virtuel.' };
  }

  if (has(t, ['profil', 'mon compte', 'parametres', 'reglages'])) {
    return { type: 'navigate', path: '/profile', message: 'Ouverture de votre profil.' };
  }

  if (has(t, ['catalogue', 'accueil', 'decouvrir', 'oeuvres', 'acheter'])) {
    return { type: 'navigate', path: '/', message: 'Voici le catalogue des œuvres.' };
  }

  return { type: 'unknown', message: "Je n'ai pas compris. Dites aide pour connaître les commandes." };
};

/**
 * Extrait un prix d'une phrase dictée : « 350 euros » → "350", « 12,5 € » → "12.5".
 * Renvoie une chaîne vide si aucun nombre n'est trouvé.
 */
export const parsePrice = (spoken: string): string => {
  const match = spoken.replace(/\s(?=\d{3}\b)/g, '').match(/\d+(?:[.,]\d+)?/);
  return match ? match[0].replace(',', '.') : '';
};
