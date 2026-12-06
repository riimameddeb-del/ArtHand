/**
 * Règles métier d'ArtHand, sans dépendance (utilisables côté serveur et côté navigateur).
 * Elles sont couvertes par les tests unitaires (src/business.test.ts).
 */

export type Role = 'artist' | 'buyer';
export type Disability = 'none' | 'sourd' | 'aveugle' | 'moteur' | 'cognitif' | 'autre';

export const ROLES: Role[] = ['artist', 'buyer'];
export const ARTIST_DISABILITIES: Disability[] = ['sourd', 'aveugle', 'moteur', 'cognitif', 'autre'];

// ---------- Panier ----------

export interface PricedItem { price: number; quantity: number }

/** Sous-total d'une ligne : prix × quantité. */
export const lineTotal = (price: number, quantity: number): number =>
  Math.round(price * quantity * 100) / 100;

/** Total du panier (0 pour un panier vide). */
export const computeSubtotal = (items: PricedItem[]): number =>
  Math.round(items.reduce((acc, item) => acc + item.price * item.quantity, 0) * 100) / 100;

/** 150 → "150.00 €" */
export const formatPrice = (amount: number): string => `${amount.toFixed(2)} €`;

// ---------- Inscription ----------

export const isValidRole = (role: unknown): role is Role =>
  typeof role === 'string' && (ROLES as string[]).includes(role);

/**
 * Règle du cahier des charges :
 * - un artiste doit indiquer son type de handicap (« none » refusé) ;
 * - un acheteur a l'interface standard (« none »).
 */
export const isValidDisabilityForRole = (disability: unknown, role: Role): boolean => {
  if (role === 'artist') return typeof disability === 'string' && (ARTIST_DISABILITIES as string[]).includes(disability);
  return disability === undefined || disability === 'none';
};

/** Renvoie un message d'erreur, ou null si l'inscription est valide. */
export const validateRegistration = (data: { email?: string; password?: string; role?: unknown; disabilityType?: unknown }): string | null => {
  if (!data.email || !data.password) return 'Email et mot de passe requis';
  const role = data.role ?? 'buyer';
  if (!isValidRole(role)) return 'Rôle inconnu';
  if (!isValidDisabilityForRole(data.disabilityType, role)) {
    return role === 'artist'
      ? 'Un artiste doit indiquer son type de handicap'
      : "Un acheteur s'inscrit sans type de handicap";
  }
  return null;
};

// ---------- Paiement ----------

/** Numéro de carte : 16 chiffres, espaces autorisés. */
export const isValidCardNumber = (value: string): boolean => /^\d{16}$/.test(value.replace(/\s/g, ''));

/** Date d'expiration au format MM/AA, mois entre 01 et 12. */
export const isValidExpiry = (value: string): boolean => {
  const match = value.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  return month >= 1 && month <= 12;
};

/** Ajoute le « / » automatiquement pendant la saisie : "1226" → "12/26". */
export const formatExpiryInput = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

// ---------- Commandes ----------

/** Seule une commande en attente peut être annulée. */
export const canCancelOrder = (status: string): boolean => status === 'pending';

/** Message envoyé à l'artiste quand une de ses œuvres est achetée. */
export const buildSaleNotification = (artworkTitle: string): string =>
  `Bonne nouvelle ! Votre œuvre « ${artworkTitle} » vient d'être achetée.`;
