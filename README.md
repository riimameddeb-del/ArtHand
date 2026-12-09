# 🎨 ArtHand

**Place de marché d'art inclusive qui connecte les artistes en situation de handicap aux acheteurs.**

L'interface s'adapte au profil de chaque visiteur (aveugle, sourd, moteur, cognitif), et un **musée virtuel** permet de découvrir les œuvres en se promenant de salle en salle.

> Projet académique, Licence Informatique et Multimédia (SESAME).

<!-- Ajoute ici 2 ou 3 captures, par exemple :
![Accueil](docs/accueil.png)
![Musée virtuel](docs/musee.png)
![Mode accessibilité](docs/accessibilite.png)
-->

---

## ✨ Fonctionnalités

### ♿ Accessibilité adaptative
À l'inscription, l'artiste choisit son profil d'accessibilité et l'interface s'adapte automatiquement (l'acheteur a l'interface standard) :

| Profil | Adaptations |
|---|---|
| **Aveugle** | Guidage vocal (synthèse vocale), contraste élevé, mode sombre, grands textes et icônes |
| **Sourd** | Aucun son, retours par vibration |
| **Moteur** | Boutons et icônes extra-larges |
| **Cognitif** | Interface simplifiée, grands textes |

- Un **menu d'accessibilité (⚙️)** reste disponible pour tous : thème sombre, contraste élevé, assistant vocal, mode universel.
- **Assistant vocal** : au premier passage sur l'appareil, il propose son aide, et le visiteur peut répondre à voix haute (reconnaissance vocale).
- **Commandes vocales** (assistant activé) : « catalogue », « musée », « panier », « mes commandes », « mon profil », « retour », « déconnexion », « aide »… et pour les artistes « Je veux vendre un tableau » → ouverture du formulaire de publication.
- **Dictée des formulaires** : bouton 🎤 à côté du titre, du prix, de la description, des couleurs et des formes d'une œuvre.
- **Tutoriel guidé** pour le profil Cognitif.

### ✅ Règles d'accessibilité du web (WCAG)
ArtHand a été conçu en suivant les **règles WCAG 2.1, niveau AA**, et vérifié avec l'outil d'audit **axe** sur chaque page et pour chaque profil :
- **Lecteur d'écran** : tous les boutons et champs ont un nom lisible, la page est en français (`lang="fr"`), les notifications sont annoncées (zone `aria-live`), le panier et les favoris sont de vraies fenêtres (`role="dialog"`).
- **Clavier** : tout se fait sans souris (Tab, Entrée, Échap pour fermer une fenêtre, flèches dans le musée), avec un contour de focus toujours visible.
- **Contrastes** : couleurs de la marque assombries pour un contraste d'au moins 4,5:1 avec le texte ; en contraste élevé, aucun texte gris ou pâle.
- **Mouvement** : les animations s'arrêtent pour le profil Cognitif et quand l'ordinateur demande de réduire les animations (`prefers-reduced-motion`).
- **Cibles tactiles** d'au moins 44 × 44 px, et affichage adapté au téléphone.

> Quelques petits textes décoratifs restent à améliorer. Un test avec un vrai lecteur d'écran (NVDA) est prévu.

### 🏛️ Musée virtuel
- Salles **Peinture** et **Sculpture** à parcourir avec un avatar.
- Fiche détaillée de chaque œuvre (couleurs, formes, artiste), zoom et ajout au panier.

### 🛒 Place de marché
- Catalogue avec recherche, favoris, panier et historique des commandes.
- **Paiement Stripe**.

### 👩‍🎨 Espace artiste
- Gestion du catalogue d'œuvres.
- **Tableau de bord des ventes** avec graphiques (Recharts) et avis clients.

### 🔐 Back-end
- API REST **Express** documentée avec **Swagger** (`/api-docs`).
- Authentification **JWT** et mots de passe chiffrés (Bcrypt), validation des données (Zod).
- Notifications dans l'application et **e-mail de confirmation de commande** via Mailtrap (Nodemailer). Sans identifiants Mailtrap dans `.env`, l'envoi est simulé dans la console.
- Notifications push (Firebase FCM) : routes prêtes, envoi **simulé** dans cette version.

## 🛠️ Technologies

| Front-end | Back-end | Outils |
|---|---|---|
| React 19, TypeScript, Vite | Node.js, Express | Docker, Docker Compose |
| Web Speech API (synthèse et reconnaissance vocales) | Nodemailer (Mailtrap) | |
| Tailwind CSS 4, Framer Motion | MongoDB (Mongoose) | Jest, Supertest |
| React Router, Recharts, Lucide | JWT, Bcrypt, Zod, Stripe | Swagger / OpenAPI |

## 🚀 Lancer le projet

### Prérequis
- Node.js 18+
- MongoDB (ou Docker)

### En local
```bash
git clone https://github.com/riimameddeb-del/ArtHand.git
cd ArtHand
npm install
cp .env.example .env    # puis remplir les variables (MongoDB, Stripe, JWT, Mailtrap)
npm run seed            # (optionnel) remplit la base avec des œuvres d'exemple
npm run dev
```
L'application est disponible sur `http://localhost:3000`.

### Avec Docker
```bash
docker-compose up --build
```
Lance l'application et une base MongoDB, sur `http://localhost:3000`.

## 🧪 Tests
```bash
npm test                  # tests unitaires (Jest) : panier, inscription, paiement, commandes, commandes vocales
npm run test:integration  # tests d'intégration sur l'API (serveur lancé + npm run seed)
```

## 📂 Structure

```
src/
├── pages/        Marketplace, MuseumPage, ArtistDashboard, Checkout, Profil…
├── components/   Navbar, panier, favoris, assistant vocal, tutoriel…
├── context/      Accessibilité, authentification, panier, favoris, recherche
├── models/       Schémas Mongoose
└── lib/          Synthèse vocale, reconnaissance vocale, commandes vocales
server.ts         API Express, Stripe, Swagger
```

---

👩‍💻 **Rima Meddeb** · Étudiante en Licence Informatique et Multimédia
[GitHub](https://github.com/riimameddeb-del) · [Portfolio](https://riimameddeb-del.github.io/Portfolio)
