import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { useAccessibility } from '../context/AccessibilityContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Clock, Truck, CheckCircle2, FileText, XCircle, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

export const OrderHistory = () => {
  const { user } = useAuth();
  const { settings, announce, visualAlert } = useAccessibility();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('arthand_token');
      if (!user || !token) return;
      setLoading(true);
      try {
        const response = await fetch('/api/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const ordersData = await response.json();
          setOrders(ordersData);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
      setLoading(false);
    };

    fetchOrders();
  }, [user]);

  const cancelOrder = async (orderId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette commande ?")) return;

    try {
      const token = localStorage.getItem('arthand_token');
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        visualAlert('success', "Commande annulée");
        announce("La commande a été annulée avec succès.");
        setOrders(prev => prev.map(o => o._id === orderId || o.id === orderId ? { ...o, status: 'cancelled' } : o));
      } else {
        const err = await response.json();
        visualAlert('error', err.error);
      }
    } catch (error) {
      console.error(error);
      visualAlert('error', "Erreur lors de l'annulation");
    }
  };

  const getStatusInfo = (status: string) => {
    switch(status) {
      case 'pending': return { label: 'En attente', icon: Clock, color: 'bg-sunny-yellow text-stone-900 shadow-sunny-yellow/20' };
      case 'shipped': return { label: 'Expédié', icon: Truck, color: 'bg-kofi-blue text-white shadow-kofi-blue/20' };
      case 'delivered': return { label: 'Livré', icon: CheckCircle2, color: 'bg-green-500 text-white shadow-green-500/20' };
      case 'cancelled': return { label: 'Annulé', icon: XCircle, color: 'bg-red-100 text-red-500' };
      default: return { label: status, icon: Package, color: 'bg-stone-100' };
    }
  };

  return (
    <div className={`min-h-screen ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-6 py-20">
        <header className="mb-16">
          <h1 className="text-6xl font-black tracking-tighter mb-4 uppercase serif text-kofi-blue leading-none">Mes Achats</h1>
          <p className="text-stone-500 font-bold uppercase tracking-widest text-xs">Suivez vos coups de cœur artistiques</p>
        </header>

        <div className="space-y-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-kofi-blue" size={48} />
              <p className="font-bold text-stone-500">Chargement de vos commandes...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[40px] border-4 border-white shadow-xl">
              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package size={32} className="text-stone-300" />
              </div>
              <p className="font-bold text-stone-500">Vous n'avez pas encore passé de commande.</p>
            </div>
          ) : (
            orders.map((order) => {
              const status = getStatusInfo(order.status);
              const isExpanded = expandedOrder === order.id;
              const date = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);

              return (
                <div 
                  key={order.id}
                  className={`bubble-card overflow-hidden transition-all duration-500 ${
                    settings.highContrast ? 'border-white bg-black' : ''
                  } ${isExpanded ? 'ring-4 ring-kofi-blue/10' : ''}`}
                >
                  <div 
                    onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                    className="p-8 cursor-pointer flex flex-wrap items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-6">
                      <div className={`p-4 rounded-3xl ${settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-lg shadow-kofi-blue/30'}`}>
                        <Package size={24} />
                      </div>
                      <div>
                        <h3 className="font-black text-lg uppercase tracking-tight truncate max-w-[150px]">{order.id}</h3>
                        <p className="text-xs font-bold text-stone-500">{date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="text-xs font-black uppercase text-stone-300 tracking-widest mb-1">Montant</p>
                        <p className="text-2xl font-black text-berry-pink tracking-tight">{order.total}€</p>
                      </div>
                      <div className={`flex items-center gap-2 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg ${status.color}`}>
                        <status.icon size={16} />
                        {status.label}
                      </div>
                      {isExpanded ? <ChevronUp size={24} className="text-stone-300" /> : <ChevronDown size={24} className="text-stone-300" />}
                    </div>
                  </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t-2 border-stone-100"
                    >
                      <div className="p-8 space-y-6">
                        <div className="grid gap-4">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl">
                              <div className="flex items-center gap-4">
                                <img src={item.imageUrl} alt={item.title} className="w-14 h-14 rounded-xl object-cover" />
                                <div>
                                  <p className="font-black text-xs uppercase">{item.title}</p>
                                  <p className="text-[10px] font-bold text-stone-500">Quantité: {item.quantity}</p>
                                </div>
                              </div>
                              <p className="font-black text-sm">{item.price}€</p>
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-4 pt-4">
                          <button 
                            className="flex-1 py-4 rounded-2xl bg-white border-2 border-stone-200 text-stone-800 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:border-kofi-blue transition-colors shadow-sm"
                          >
                            <FileText size={16} />
                            Voir le reçu
                          </button>
                          {order.status === 'pending' && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                cancelOrder(order._id || order.id);
                              }}
                              className="flex-1 py-4 rounded-2xl bg-red-50 text-red-500 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all shadow-sm shadow-red-100"
                            >
                              <XCircle size={16} />
                              Annuler
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </main>
    </div>
  );
};
