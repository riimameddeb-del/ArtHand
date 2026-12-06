/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { SearchProvider } from './context/SearchContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Marketplace } from './pages/Marketplace';
import { ArtistDashboard } from './pages/ArtistDashboard';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderHistory } from './pages/OrderHistory';
import { ProfilePage } from './pages/ProfilePage';
import { MuseumPage } from './pages/MuseumPage';
import { ArtworkDetail } from './pages/ArtworkDetail';
import { VocalAnnouncer } from './components/VocalAnnouncer';
import { VocalWizard } from './components/VocalWizard';
import { NotificationSystem } from './components/NotificationSystem';
import { TutorialGuide } from './components/TutorialGuide';
import { VoiceCommands } from './components/VoiceCommands';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const AppContent = () => {
  const { user } = useAuth();
  const { announce } = useAccessibility();

  const uid = user?.uid;
  const displayName = user?.displayName;

  // Le profil du compte est appliqué par AccessibilityContext.
  // Ici, on souhaite seulement la bienvenue à voix haute (n'est entendu que si l'assistant vocal est actif).
  useEffect(() => {
    if (uid) {
      announce(`Bienvenue ${displayName || 'sur ArtHand'}.`);
    }
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <VocalAnnouncer />
      <VocalWizard />
      <NotificationSystem />
      <TutorialGuide />
      <VoiceCommands />
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Marketplace />
        </ProtectedRoute>
      } />
      <Route path="/artist/dashboard" element={
        <ProtectedRoute>
          <ArtistDashboard />
        </ProtectedRoute>
      } />
      <Route path="/checkout" element={
        <ProtectedRoute>
          <CheckoutPage />
        </ProtectedRoute>
      } />
      <Route path="/history" element={
        <ProtectedRoute>
          <OrderHistory />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      } />
      <Route path="/museum" element={
        <ProtectedRoute>
          <MuseumPage />
        </ProtectedRoute>
      } />
      <Route path="/artwork/:id" element={
        <ProtectedRoute>
          <ArtworkDetail />
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AccessibilityProvider initialType="none">
          <SearchProvider>
            <CartProvider>
              <FavoritesProvider>
                <AppContent />
              </FavoritesProvider>
            </CartProvider>
          </SearchProvider>
        </AccessibilityProvider>
      </AuthProvider>
    </Router>
  );
}
