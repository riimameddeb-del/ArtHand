/**
 * Tests d'intégration ArtHand.
 * Ils appellent la vraie API : lancez d'abord MongoDB, `npm run seed`, puis `npm run dev`,
 * et dans un autre terminal : `npm run test:integration`.
 */
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

let passed = 0;
let failed = 0;

const check = (label: string, ok: boolean, detail = '') => {
  if (ok) {
    passed++;
    console.log(`✅ ${label}`);
  } else {
    failed++;
    console.log(`❌ ${label}${detail ? ` — ${detail}` : ''}`);
  }
};

const post = (path: string, body: unknown, token?: string) =>
  fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });

const login = async (email: string, password: string) => {
  const res = await post('/api/auth/login', { email, password });
  return res.ok ? ((await res.json()) as any) : null;
};

async function runTests() {
  console.log('--- ArtHand : tests d’intégration ---\n');
  const stamp = Date.now();

  // 1. Inscription artiste avec type de handicap → connexion → profil adapté
  const artistEmail = `artiste_${stamp}@test.com`;
  const regArtist = await post('/api/auth/register', { email: artistEmail, password: 'secret123', role: 'artist', disabilityType: 'aveugle' });
  const artistSession = regArtist.ok ? await login(artistEmail, 'secret123') : null;
  check('Inscription artiste + handicap → token JWT généré, profil « aveugle »',
    !!artistSession?.token && artistSession.user.disabilityType === 'aveugle', regArtist.ok ? '' : await regArtist.text());

  // 2. Artiste sans type de handicap → erreur
  const regNoDisability = await post('/api/auth/register', { email: `artiste_sans_${stamp}@test.com`, password: 'secret123', role: 'artist' });
  check('Inscription artiste sans handicap → erreur retournée', regNoDisability.status === 400);

  // 3. Acheteur standard
  const buyerEmail = `acheteur_${stamp}@test.com`;
  const regBuyer = await post('/api/auth/register', { email: buyerEmail, password: 'secret123', role: 'buyer', disabilityType: 'none' });
  const buyerSession = regBuyer.ok ? await login(buyerEmail, 'secret123') : null;
  check('Inscription acheteur standard → token généré', !!buyerSession?.token, regBuyer.ok ? '' : await regBuyer.text());

  // 4. Comptes de démonstration (créés par npm run seed)
  const seededArtist = await login('artist@arthand.com', 'artist123');
  check('Connexion du compte de test artiste (rôle artiste)', seededArtist?.user?.role === 'artist');
  const seededBuyer = await login('buyer@arthand.com', 'buyer123');
  check('Connexion du compte de test acheteur (rôle acheteur)', seededBuyer?.user?.role === 'buyer');

  if (!buyerSession?.token) {
    console.log('\nArrêt : impossible de tester les commandes sans compte acheteur.');
  } else {
    // 5. Création de commande : total recalculé par le serveur (100×2 + 110×1 = 310 €)
    const orderRes = await post('/api/orders', {
      items: [
        { id: 'a1', title: 'Œuvre test 1', price: 100, quantity: 2 },
        { id: 'a2', title: 'Œuvre test 2', price: 110, quantity: 1 },
      ],
      total: 1, // valeur volontairement fausse : le serveur doit l'ignorer
      stripePaymentIntentId: `pi_test_${stamp}`,
    }, buyerSession.token);
    const order = orderRes.ok ? ((await orderRes.json()) as any) : null;
    check('Création commande (panier 2 articles) → total correct 310 €', order?.total === 310, order ? `total = ${order.total}` : await orderRes.text());

    // 6. Annulation d'une commande en attente
    if (order?._id) {
      const cancelRes = await fetch(`${BASE_URL}/api/orders/${order._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${buyerSession.token}` },
      });
      check('Annulation d’une commande en attente → autorisée', cancelRes.ok);

      // 7. Une commande déjà annulée ne peut plus l'être
      const cancelAgain = await fetch(`${BASE_URL}/api/orders/${order._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${buyerSession.token}` },
      });
      check('Annulation d’une commande qui n’est plus en attente → refusée', cancelAgain.status === 400);
    }

    // 8. E-mail de confirmation (Mailtrap ou simulé)
    const mailRes = await post('/api/send-confirmation-email', { email: buyerEmail, orderId: `pi_test_${stamp}`, amount: 310 });
    const mail = mailRes.ok ? ((await mailRes.json()) as any) : null;
    check('E-mail de confirmation de commande (Mailtrap ou simulé)', mail?.status === 'sent' || mail?.status === 'simulated');
  }

  console.log(`\nRésultat : ${passed} réussi(s), ${failed} échoué(s)`);
  process.exit(failed ? 1 : 0);
}

runTests().catch(err => {
  console.error('Erreur pendant les tests :', err.message, '\nLe serveur est-il lancé sur', BASE_URL, '?');
  process.exit(1);
});
