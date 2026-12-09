import { parseVoiceCommand, parsePrice, normalize } from './lib/voiceCommands';

describe('Commandes vocales — navigation', () => {
  it('« Je veux vendre un tableau » ouvre le formulaire de publication pour un artiste', () => {
    const action = parseVoiceCommand('Je veux vendre un tableau', 'artist');
    expect(action).toMatchObject({ type: 'navigate', path: '/artist/dashboard?tab=publish' });
  });

  it('refuse la publication à un acheteur', () => {
    expect(parseVoiceCommand('je veux publier une œuvre', 'buyer').type).toBe('denied');
  });

  it('ouvre le musée virtuel (avec ou sans accent)', () => {
    expect(parseVoiceCommand('Emmène-moi au musée', 'buyer')).toMatchObject({ type: 'navigate', path: '/museum' });
    expect(parseVoiceCommand('musee', 'buyer')).toMatchObject({ type: 'navigate', path: '/museum' });
  });

  it('distingue « mes commandes » (historique) et « commander » (panier)', () => {
    expect(parseVoiceCommand('Montre-moi mes commandes', 'buyer')).toMatchObject({ path: '/history' });
    expect(parseVoiceCommand('Je veux commander', 'buyer')).toMatchObject({ path: '/checkout' });
  });

  it('distingue « mes œuvres » (espace artiste) et « œuvres » (catalogue)', () => {
    expect(parseVoiceCommand('mes œuvres', 'artist')).toMatchObject({ path: '/artist/dashboard?tab=my-works' });
    expect(parseVoiceCommand('voir les œuvres', 'buyer')).toMatchObject({ path: '/' });
  });

  it('ouvre le panier, le profil et le tableau de bord', () => {
    expect(parseVoiceCommand('mon panier', 'buyer')).toMatchObject({ path: '/checkout' });
    expect(parseVoiceCommand('mon profil', 'buyer')).toMatchObject({ path: '/profile' });
    expect(parseVoiceCommand('tableau de bord', 'artist')).toMatchObject({ path: '/artist/dashboard' });
  });

  it('gère aide, retour, stop et déconnexion', () => {
    expect(parseVoiceCommand('aide', 'buyer').type).toBe('help');
    expect(parseVoiceCommand('retour', 'buyer').type).toBe('back');
    expect(parseVoiceCommand('stop', 'buyer').type).toBe('stop');
    expect(parseVoiceCommand('Déconnexion', 'artist').type).toBe('logout');
  });

  it('répond « je n’ai pas compris » pour une phrase inconnue', () => {
    expect(parseVoiceCommand('quelle heure est-il', 'buyer').type).toBe('unknown');
    expect(parseVoiceCommand('', 'buyer').type).toBe('unknown');
  });
});

describe('Commandes vocales — outils', () => {
  it('normalise le texte (minuscules, sans accents)', () => {
    expect(normalize('  Musée   VIRTUEL ')).toBe('musee virtuel');
  });

  it('extrait un prix dicté', () => {
    expect(parsePrice('350 euros')).toBe('350');
    expect(parsePrice('12,5 €')).toBe('12.5');
    expect(parsePrice('1 200 euros')).toBe('1200');
    expect(parsePrice('gratuit')).toBe('');
  });
});
