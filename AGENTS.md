# ArtHand Project Rules

## Accessibility First
The application MUST adapt its interface based on the artist's disability type:
- **Sourd (Deaf)**: Use visual alerts, non-audio based feedback.
- **Aveugle (Blind)**: High contrast, large icons (for low vision), strict screen reader compatibility (ARIA labels).
- **Moteur (Motor)**: Large touch targets (min 48x48px), simplified navigation.
- **Cognitif (Cognitive)**: Simplified language, high contrast, minimalist design.

## Technical Stack
- **Frontend**: React 18 + Vite + Tailwind + Framer Motion.
- **Backend**: Node.js + Express (Server-side API).
- **Database/Auth**: Firebase Firestore + Firebase Auth.
- **Payments**: Stripe.
