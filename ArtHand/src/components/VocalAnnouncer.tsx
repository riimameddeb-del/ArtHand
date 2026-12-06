import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAccessibility } from '../context/AccessibilityContext';

export const VocalAnnouncer = () => {
  const location = useLocation();
  const { announce, settings, hasInteracted } = useAccessibility();

  useEffect(() => {
    if (settings.hasConfiguredVocal && settings.vocalGuidance && hasInteracted) {
      let announcement = "Vous êtes sur la page ";
      
      const PAGE_NAMES: Record<string, string> = {
        '/': 'du catalogue des œuvres',
        '/artist/dashboard': 'de votre tableau de bord artiste',
        '/auth': 'de connexion et d\'inscription',
        '/checkout': 'de paiement sécurisé',
        '/history': 'de l\'historique de vos achats',
        '/profile': 'de votre profil et paramètres',
        '/museum': 'du musée virtuel ArtHand'
      };
      
      announcement += PAGE_NAMES[location.pathname] || 'nouvelle';
      
      announce(announcement);
    }
  }, [location.pathname, settings.vocalGuidance, settings.hasConfiguredVocal, announce, hasInteracted]);

  return null;
};
