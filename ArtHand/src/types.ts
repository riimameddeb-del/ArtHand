export interface Artwork {
  id: string;
  title: string;
  artistName: string;
  artistDisability: string;
  price: number;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  style: string;
  technique: string;
}

export type DisabilityType = 'none' | 'sourd' | 'aveugle' | 'moteur' | 'cognitif' | 'autre';

export interface AccessibilitySettings {
  highContrast: boolean;
  darkMode: boolean;
  largeIcons: boolean;
  simplifiedUI: boolean;
  screenReaderOptimized: boolean;
  vibrationFeedback: boolean;
  largeText: boolean;
  disabilityType: DisabilityType;
  extraLargeButtons: boolean;
  vocalGuidance: boolean;
  hasConfiguredVocal: boolean;
}
