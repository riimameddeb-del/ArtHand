import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { computeSubtotal } from '../lib/business';
import { useAuth } from './AuthContext';
import { useAccessibility } from './AccessibilityContext';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  artistId: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: any) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  subtotal: number;
  total: number;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { announce, visualAlert } = useAccessibility();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial load from LocalStorage (for guests) or Backend (for logged in users)
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      const token = localStorage.getItem('arthand_token');
      
      if (user && token) {
        try {
          const response = await fetch('/api/cart', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setItems(data.items || []);
          } else {
             // Fallback to local
             const saved = localStorage.getItem('arthand_cart');
             setItems(saved ? JSON.parse(saved) : []);
          }
        } catch (error) {
          console.error("Error loading cart from backend:", error);
        }
      } else {
        const saved = localStorage.getItem('arthand_cart');
        setItems(saved ? JSON.parse(saved) : []);
      }
      setLoading(false);
    };

    loadCart();
  }, [user]);

  // Sync to Storage
  useEffect(() => {
    if (loading) return;

    const syncCart = async () => {
      const token = localStorage.getItem('arthand_token');
      if (user && token) {
        try {
          await fetch('/api/cart', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ items })
          });
        } catch (error) {
          console.error("Error syncing cart to backend:", error);
        }
      } else {
        localStorage.setItem('arthand_cart', JSON.stringify(items));
      }
    };

    syncCart();
  }, [items, user, loading]);

  const addToCart = useCallback((product: any) => {
    setItems(current => {
      const existing = current.find(i => i.id === product.id);
      if (existing) {
        return current.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...current, { ...product, quantity: 1 }];
    });
    announce(`${product.title} ajouté au panier.`);
    visualAlert('success', `"${product.title}" ajouté au panier ✅`);
  }, [announce, visualAlert]);

  const removeFromCart = useCallback((id: string) => {
    setItems(current => {
      const item = current.find(i => i.id === id);
      const newItems = current.filter(i => i.id !== id);
      if (item) announce(`${item.title} supprimé du panier.`);
      return newItems;
    });
  }, [announce]);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems(current => current.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, i.quantity + delta);
        if (newQty !== i.quantity) {
          announce(`Quantité ${delta > 0 ? 'augmentée' : 'diminuée'} à ${newQty} pour ${i.title}`);
        }
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  }, [announce]);

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal = useMemo(() => computeSubtotal(items), [items]);
  const total = subtotal;

  const contextValue = useMemo(() => ({
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    total,
    loading
  }), [items, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, total, loading]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
