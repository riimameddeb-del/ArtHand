import {
  lineTotal, computeSubtotal, formatPrice, isValidRole, isValidDisabilityForRole,
  validateRegistration, isValidCardNumber, isValidExpiry, formatExpiryInput,
  canCancelOrder, buildSaleNotification,
} from './lib/business';

describe('Panier', () => {
  it('calcule le total avec plusieurs articles (150×2 + 80×1 + 200×3 = 980)', () => {
    expect(computeSubtotal([
      { price: 150, quantity: 2 },
      { price: 80, quantity: 1 },
      { price: 200, quantity: 3 },
    ])).toBe(980);
  });

  it('retourne 0 pour un panier vide', () => {
    expect(computeSubtotal([])).toBe(0);
  });

  it('calcule le sous-total d’un article (150 × 3 = 450)', () => {
    expect(lineTotal(150, 3)).toBe(450);
  });

  it('formate un prix (150 → 150.00 €)', () => {
    expect(formatPrice(150)).toBe('150.00 €');
  });
});

describe('Inscription et rôles', () => {
  it('accepte les rôles artiste et acheteur, refuse un rôle inconnu', () => {
    expect(isValidRole('artist')).toBe(true);
    expect(isValidRole('buyer')).toBe(true);
    expect(isValidRole('admin')).toBe(false);
  });

  it('artiste : types de handicap valides acceptés, « none » refusé', () => {
    expect(isValidDisabilityForRole('aveugle', 'artist')).toBe(true);
    expect(isValidDisabilityForRole('autre', 'artist')).toBe(true);
    expect(isValidDisabilityForRole('none', 'artist')).toBe(false);
  });

  it('inscription artiste sans type de handicap : erreur', () => {
    expect(validateRegistration({ email: 'a@a.com', password: 'x', role: 'artist' }))
      .toBe('Un artiste doit indiquer son type de handicap');
  });

  it('inscription acheteur standard : valide', () => {
    expect(validateRegistration({ email: 'b@b.com', password: 'x', role: 'buyer', disabilityType: 'none' })).toBeNull();
    expect(validateRegistration({ email: 'b@b.com', password: 'x' })).toBeNull();
  });

  it('inscription sans email ou mot de passe : erreur', () => {
    expect(validateRegistration({ email: '', password: 'x' })).toBe('Email et mot de passe requis');
  });
});

describe('Paiement', () => {
  it('valide un numéro de carte à 16 chiffres (espaces acceptés)', () => {
    expect(isValidCardNumber('4242 4242 4242 4242')).toBe(true);
    expect(isValidCardNumber('4242 4242')).toBe(false);
    expect(isValidCardNumber('4242 4242 4242 424a')).toBe(false);
  });

  it('valide le format d’expiration MM/AA', () => {
    expect(isValidExpiry('12/26')).toBe(true);
    expect(isValidExpiry('13/26')).toBe(false);
    expect(isValidExpiry('1226')).toBe(false);
  });

  it('ajoute le « / » pendant la saisie de la date', () => {
    expect(formatExpiryInput('1226')).toBe('12/26');
    expect(formatExpiryInput('1')).toBe('1');
  });
});

describe('Commandes', () => {
  it('autorise l’annulation d’une commande en attente, refuse si expédiée', () => {
    expect(canCancelOrder('pending')).toBe(true);
    expect(canCancelOrder('shipped')).toBe(false);
  });

  it('génère la notification de vente pour l’artiste avec le titre de l’œuvre', () => {
    expect(buildSaleNotification('Éclats de Silence')).toContain('Éclats de Silence');
  });
});
