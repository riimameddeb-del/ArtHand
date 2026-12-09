import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { TrendingUp, DollarSign, Package, MessageSquare, ArrowUpRight, Clock, CheckCircle2, Truck, Star, PlusCircle, Upload, Image as ImageIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSearchParams } from 'react-router-dom';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { parsePrice } from '../lib/voiceCommands';

export const ArtistDashboard: React.FC = () => {
  const MOCK_SALES_DATA = [
    { name: 'Jan', views: 400, clicks: 240 },
    { name: 'Fév', views: 600, clicks: 380 },
    { name: 'Mar', views: 800, clicks: 520 },
    { name: 'Avr', views: 1200, clicks: 790 },
    { name: 'Mai', views: 1955, clicks: 1100 },
  ];
  const MOCK_REVIEWS = [
    {
      id: '1',
      artwork: 'Éclats de Silence',
      rating: 5,
      comment: "Une œuvre d'une sensibilité incroyable. Les textures sont si riches que l'on ressent l'émotion de l'artiste même à travers l'écran. Livraison parfaite.",
      user: 'Marie-Laure D.'
    },
    {
      id: '2',
      artwork: 'Vibration Tactile',
      rating: 4,
      comment: "Le travail sur la matière est fascinant. C'est plus qu'une peinture, c'est une expérience sensorielle. Bravo ArtHand pour cette mise en avant des talents !",
      user: 'Thomas Br.'
    },
    {
      id: '3',
      artwork: 'Horizon Bleu',
      rating: 5,
      comment: "Acheté pour mon cabinet médical. Les patients sont apaisés par cette œuvre. On sent une vraie force tranquille se dégager de ce tableau.",
      user: 'Dr. Sophie L.'
    },
    {
      id: '4',
      artwork: 'Danse Immobile',
      rating: 5,
      comment: "L'artiste a réussi à capturer le mouvement avec une telle précision. C'est magnifique de voir comment le handicap se transforme en une force créatrice pure.",
      user: 'Jean-Pierre R.'
    }
  ];
  const MOCK_ORDERS = [
    {
      _id: 'ord_7af8b9c1',
      items: [{ title: 'Éclats de Silence' }],
      buyerEmail: 'marie.dupont@email.com',
      total: 450,
      status: 'shipped',
      createdAt: '2026-05-10T14:30:00Z'
    },
    {
      _id: 'ord_2d3e4f5g',
      items: [{ title: 'Vibration Tactile' }],
      buyerEmail: 'thomas.bernard@email.com',
      total: 320,
      status: 'pending',
      createdAt: '2026-05-15T09:15:00Z'
    },
    {
      _id: 'ord_9h8i7j6k',
      items: [{ title: 'Horizon Bleu' }],
      buyerEmail: 'sophie.legr@email.com',
      total: 600,
      status: 'delivered',
      createdAt: '2026-04-20T11:45:00Z'
    }
  ];
  const { settings, announce, visualAlert } = useAccessibility();
  const { user } = useAuth();
  type Tab = 'stats' | 'orders' | 'reviews' | 'publish' | 'my-works' | 'community';
  const TABS: Tab[] = ['stats', 'orders', 'reviews', 'publish', 'my-works', 'community'];
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as Tab | null;
  const [activeTab, setActiveTab] = useState<Tab>(tabFromUrl && TABS.includes(tabFromUrl) ? tabFromUrl : 'stats');

  // Les commandes vocales ouvrent un onglet via l'URL (ex. « je veux vendre » → ?tab=publish)
  React.useEffect(() => {
    if (tabFromUrl && TABS.includes(tabFromUrl)) setActiveTab(tabFromUrl);
  }, [tabFromUrl]); // eslint-disable-line react-hooks/exhaustive-deps
  const [selectedArtwork, setSelectedArtwork] = useState<any | null>(null);
  const [newArtwork, setNewArtwork] = useState({ title: '', description: '', price: '', room: '', colors: '', shapes: '', imageUrl: '' });
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const stats = [
    { label: 'Ventes Totales', value: '1,370€', icon: DollarSign, trend: '+12%', color: 'bg-green-500' },
    { label: 'Vues Totales', value: '1,955', icon: TrendingUp, trend: '+5%', color: 'bg-blue-500' },
    { label: 'Commandes', value: '12', icon: Package, trend: '0%', color: 'bg-orange-500' },
    { label: 'Avis Clients', value: '4.8', icon: MessageSquare, trend: '+0.2', color: 'bg-purple-500' },
  ];

  const [orders, setOrders] = useState<any[]>(MOCK_ORDERS);
  const [myArtworks, setMyArtworks] = useState<any[]>([]);
  const [communityArtworks, setCommunityArtworks] = useState<any[]>([]);
  const [isLoadingWorks, setIsLoadingWorks] = useState(false);

  const fetchMyWorks = async () => {
    const token = localStorage.getItem('arthand_token');
    if (!token) return;
    try {
      setIsLoadingWorks(true);
      const res = await fetch('/api/artist/artworks', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setMyArtworks(await res.json());
    } catch (err) { console.error(err); }
    finally { setIsLoadingWorks(false); }
  };

  const fetchCommunityWorks = async () => {
    try {
      setIsLoadingWorks(true);
      const res = await fetch('/api/artworks');
      if (res.ok) {
        const allWorks = await res.json();
        // Filter to show works from other disabled artists
        const otherArtistsWorks = allWorks.filter((w: any) => w.artistId !== user?.uid && w.artistDisability !== 'none');
        setCommunityArtworks(otherArtistsWorks);
      }
    } catch (err) { console.error(err); }
    finally { setIsLoadingWorks(false); }
  };

  React.useEffect(() => {
    if (activeTab === 'my-works') fetchMyWorks();
    if (activeTab === 'community') fetchCommunityWorks();
  }, [activeTab]);

  React.useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('arthand_token');
      if (token) {
        try {
          const ordersRes = await fetch('/api/artist/orders', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (ordersRes.ok) {
            const fetchedOrders = await ordersRes.json();
            if (fetchedOrders.length > 0) {
              setOrders(prev => [...fetchedOrders, ...prev.filter(mo => !fetchedOrders.find((fo: any) => fo._id === mo._id))]);
            }
          }
        } catch (err) { console.error(err); }
      }
    };
    fetchData();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setNewArtwork(prev => ({ ...prev, imageUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async () => {
    const token = localStorage.getItem('arthand_token');
    if (!token) return;

    if (!newArtwork.title || !newArtwork.price || !newArtwork.imageUrl) {
      visualAlert('error', "Veuillez remplir les champs obligatoires (Titre, Prix, Image).");
      return;
    }

    try {
      const url = isEditing ? `/api/artworks/${isEditing}` : '/api/artworks';
      const method = isEditing ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newArtwork)
      });

      if (response.ok) {
        visualAlert('success');
        announce(isEditing ? "L'œuvre a été mise à jour avec succès !" : "L'œuvre a été publiée avec succès ! Elle est maintenant visible dans le Musée Virtuel ArtHand.");
        setNewArtwork({ title: '', description: '', price: '', room: '', colors: '', shapes: '', imageUrl: '' });
        setImagePreview(null);
        setIsEditing(null);
        setActiveTab('my-works');
        fetchMyWorks();
      } else {
        const errorData = await response.json();
        visualAlert('error', errorData.error);
      }
    } catch (err) {
      console.error(err);
      visualAlert('error', "Une erreur est survenue lors de la publication.");
    }
  };

  const handleRemove = async (id: string, title: string) => {
    if (!id) {
      visualAlert('error', "ID de l'œuvre manquant.");
      return;
    }

    try {
      // Use window.confirm for better reliability in iFrames
      const isConfirmed = window.confirm(`Êtes-vous sûr de vouloir retirer "${title}" ?`);
      if (!isConfirmed) return;

      const token = localStorage.getItem('arthand_token');
      if (!token) return;

      console.log(`[ArtistDashboard] Removing artwork: ${id}`);
      const response = await fetch(`/api/artworks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        visualAlert('success', "Œuvre retirée");
        announce(`L'œuvre ${title} a été retirée.`);
        setMyArtworks(prev => prev.filter(a => (a._id || a.id) !== id));
      } else {
        const errData = await response.json();
        visualAlert('error', errData.error || "Erreur lors du retrait");
      }
    } catch (err) {
      console.error("[ArtistDashboard] Remove error:", err);
      visualAlert('error', "Une erreur est survenue lors du retrait.");
    }
  };

  const startEditing = (artwork: any) => {
    setIsEditing(artwork._id);
    setNewArtwork({
      title: artwork.title,
      description: artwork.description,
      price: artwork.price.toString(),
      room: artwork.room || '',
      colors: artwork.colors || '',
      shapes: artwork.shapes || '',
      imageUrl: artwork.imageUrl
    });
    setImagePreview(artwork.imageUrl);
    setSelectedArtwork(null);
    setActiveTab('publish');
    announce(`Modification de l'œuvre ${artwork.title}`);
  };

  const handlePromote = (artwork: any) => {
    visualAlert('success', "Promotion activée !");
    announce(`Promotion de ${artwork.title} activée. Votre œuvre apparaîtra en haut des recherches pendant 24h.`);
    setSelectedArtwork(null);
  };
  const handleTabChange = (tab: 'stats' | 'orders' | 'reviews' | 'publish' | 'my-works' | 'community', label: string) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true }); // garde l'URL synchronisée avec l'onglet
    announce(`Onglet ${label} affiché.`);
  };

  return (
    <div className={`min-h-screen ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-20">
        <header className="mb-20">
          <div className="flex items-center gap-4 mb-6">
             <span className="bg-kofi-blue text-white text-[11px] px-5 py-2 rounded-full uppercase font-black tracking-[0.2em] shadow-lg shadow-kofi-blue/30">Votre Studio</span>
             <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse"></div>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-10 uppercase serif text-kofi-blue leading-[0.9]">Mon Espace</h1>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {[
              { id: 'stats' as const, label: 'Rapports', icon: TrendingUp },
              { id: 'orders' as const, label: 'Transactions', icon: Package },
              { id: 'my-works' as const, label: 'Mes Œuvres', icon: ImageIcon },
              { id: 'community' as const, label: 'Communauté', icon: Star },
              { id: 'reviews' as const, label: 'Avis', icon: MessageSquare },
              { id: 'publish' as const, label: 'Publier', icon: PlusCircle }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id, tab.label)}
                className={`px-10 py-5 rounded-[32px] font-black uppercase tracking-[0.2em] text-xs transition-all duration-500 shadow-xl border-4 flex flex-col md:flex-row items-center gap-3 whitespace-nowrap
                  ${settings.extraLargeButtons ? 'min-h-[100px] min-w-[140px] text-lg px-12' : ''}
                  ${settings.simplifiedUI ? 'min-h-[120px] justify-center text-[10px] gap-1' : ''}
                  ${activeTab === tab.id
                    ? (settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white border-berry-pink shadow-berry-pink/30 scale-105')
                    : (settings.highContrast ? 'border-white/20' : 'bg-white text-stone-400 border-white hover:border-berry-pink/20 hover:scale-105')
                }`}
              >
                {(settings.simplifiedUI || settings.extraLargeButtons) && <tab.icon size={settings.extraLargeButtons ? 36 : 28} className={settings.simplifiedUI ? 'mb-1' : ''} />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </header>

        {activeTab === 'stats' && (
          <div className="space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-10 bubble-card hover:scale-105 transition-all duration-500 ${
                    settings.highContrast ? 'border-white bg-black' : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className={`p-5 rounded-3xl ${stat.label.includes('Ventes') ? 'bg-berry-pink shadow-berry-pink/40' : 'bg-kofi-blue shadow-kofi-blue/40'} text-white shadow-xl`}>
                      <stat.icon size={28} />
                    </div>
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full font-black flex items-center gap-1 text-[10px] uppercase tracking-widest">
                      {stat.trend} <ArrowUpRight size={14} />
                    </span>
                  </div>
                  <h3 className="text-stone-400 text-[11px] font-black uppercase tracking-[0.2em] mb-3">{stat.label}</h3>
                  <div className="text-5xl font-black serif text-kofi-blue">{stat.value}</div>
                </motion.div>
              ))}
            </div>

            <div className={`p-10 bubble-card ${
              settings.highContrast ? 'border-white bg-black' : ''
            }`}>
              <h3 className="text-3xl font-black mb-12 serif flex items-center gap-4 text-kofi-blue">
                <TrendingUp size={32} className="text-sunny-yellow" />
                Votre Impact Créatif
              </h3>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_SALES_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={settings.highContrast ? '#333' : '#f0f0f0'} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#888', fontWeight: '800' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#888', fontWeight: '800' }} />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '32px', 
                        border: '4px solid white', 
                        boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                        background: settings.highContrast ? '#000' : '#fff',
                        color: settings.highContrast ? '#fff' : '#1a1a1a',
                        fontWeight: '800'
                      }}
                    />
                    <Bar dataKey="views" fill="#29abe0" radius={[12, 12, 0, 0]} />
                    <Bar dataKey="clicks" fill="#ff5e5b" radius={[12, 12, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className={`overflow-hidden bubble-card ${
            settings.highContrast ? 'border-white bg-black' : ''
          }`}>
            <table className="w-full text-left border-collapse">
              <thead className={settings.highContrast ? 'bg-white/5' : 'bg-kofi-blue/5'}>
                <tr>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">ID Vente</th>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">Œuvre</th>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">Acheteur</th>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">Prix</th>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">Statut</th>
                  <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-kofi-blue/60">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => (
                  <tr key={order._id} className="group hover:bg-mint-bg/50 transition-colors duration-300">
                    <td className="p-8 font-mono text-xs font-bold text-stone-400">{order._id.substring(0, 8)}...</td>
                    <td className="p-8 font-black serif text-stone-800">{order.items?.[0]?.title || 'Multiple'}</td>
                    <td className="p-8 text-sm font-bold text-stone-600">{order.buyerEmail}</td>
                    <td className="p-8 font-black serif text-berry-pink">{order.total}€</td>
                    <td className="p-8">
                      <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.15em] shadow-lg ${
                        order.status === 'pending' ? 'bg-sunny-yellow text-stone-900 shadow-sunny-yellow/20' :
                        order.status === 'shipped' ? 'bg-kofi-blue text-white shadow-kofi-blue/20' :
                        'bg-green-500 text-white shadow-green-500/20'
                      }`}>
                        {order.status === 'pending' ? <Clock size={14} /> :
                         order.status === 'shipped' ? <Truck size={14} /> :
                         <CheckCircle2 size={14} />}
                        {order.status === 'pending' ? 'En attente' :
                         order.status === 'shipped' ? 'Expédié' :
                         'Livré'}
                      </div>
                    </td>
                    <td className="p-8">
                      {order.status === 'pending' && (
                         <button 
                           onClick={() => {
                             if (settings.simplifiedUI) {
                               if (window.confirm("Voulez-vous vraiment expédier cette œuvre ?")) {
                                 visualAlert('success');
                                 announce("Commande marquée comme expédiée.");
                               }
                             } else {
                               visualAlert('success');
                               announce("Commande marquée comme expédiée.");
                             }
                           }}
                           className={`px-6 py-3 rounded-2xl bg-kofi-blue text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-kofi-blue/30 hover:scale-105 active:scale-95 transition-all
                             ${settings.extraLargeButtons ? 'min-h-[60px] min-w-[150px] text-sm' : ''}
                           `}
                         >
                           Expédier
                         </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {MOCK_REVIEWS.map((review) => (
              <div key={review.id} className={`p-10 bubble-card hover:scale-[1.02] transition-all duration-500 ${
                settings.highContrast ? 'border-white bg-black' : ''
              }`}>
                <div className="flex justify-between items-start mb-6">
                  <h4 className="font-black text-xl serif text-kofi-blue">{review.artwork}</h4>
                  <div className="flex gap-1.5 p-2 bg-sunny-yellow/10 rounded-xl">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className={i < review.rating ? 'fill-sunny-yellow text-sunny-yellow' : 'text-stone-200'} />
                    ))}
                  </div>
                </div>
                <p className={`mb-8 text-lg font-medium leading-relaxed italic ${settings.highContrast ? 'text-gray-300' : 'text-stone-600/80'}`}>"{review.comment}"</p>
                <div className="flex items-center gap-5 border-t border-stone-50 pt-8">
                  <div className="w-14 h-14 rounded-3xl bg-berry-pink text-white flex items-center justify-center font-black text-xl shadow-lg shadow-berry-pink/30">
                    {review.user[0]}
                  </div>
                  <div>
                    <div className="text-base font-black text-stone-800">{review.user}</div>
                    <div className="text-xs font-black uppercase tracking-widest text-stone-400">Acheteur Fan</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'my-works' && (
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <h2 className="text-4xl font-black serif text-kofi-blue uppercase">Mes Créations Publiées</h2>
              <button 
                onClick={() => setActiveTab('publish')}
                className="bg-berry-pink text-white px-8 py-4 rounded-3xl font-black uppercase text-xs shadow-lg hover:scale-105 transition-all"
              >
                Nouvelle Œuvre
              </button>
            </div>

            {isLoadingWorks ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-kofi-blue border-t-transparent"></div>
              </div>
            ) : myArtworks.length === 0 ? (
              <div className="bubble-card p-20 text-center">
                <p className="text-stone-400 font-black uppercase tracking-widest mb-8">Vous n'avez pas encore publié d'œuvres.</p>
                <button onClick={() => setActiveTab('publish')} className="text-kofi-blue font-black uppercase underline">Commencer maintenant</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {myArtworks.map((art) => (
                  <motion.div 
                    layout
                    key={art._id}
                    className="bubble-card overflow-hidden group border-4 border-white h-full flex flex-col"
                  >
                    <div className="aspect-square overflow-hidden relative">
                      <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-2xl font-black text-sm shadow-xl">
                        {art.price}€
                      </div>
                    </div>
                      <div className="p-8 flex-1 flex flex-col">
                      <h3 className="text-2xl font-black serif text-kofi-blue mb-2">{art.title}</h3>
                      <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-4">{art.room === 'painting' ? 'Peinture' : art.room === 'sculpture' ? 'Sculpture' : 'Salle Commune'}</p>
                      <p className="text-stone-600 text-sm line-clamp-2 mb-6 flex-1 italic">{art.description}</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setSelectedArtwork(art);
                            announce(`Affichage des détails pour ${art.title}`);
                          }}
                          className="flex-1 bg-stone-100 hover:bg-stone-200 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                        >
                          Détails
                        </button>
                        <button 
                          onClick={() => handleRemove(art._id, art.title)}
                          className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                        >
                          Retirer
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'community' && (
          <div className="space-y-10">
            <div className="max-w-3xl">
              <h2 className="text-4xl font-black serif text-kofi-blue uppercase mb-4">Galerie de la Communauté</h2>
              <p className="text-stone-500 font-bold leading-relaxed mb-8">
                Inspirez-vous des créations des autres artistes handicapés d'ArtHand. 
                L'art est un langage universel qui transcende toutes les barrières.
              </p>
            </div>

            {isLoadingWorks ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-kofi-blue border-t-transparent"></div>
              </div>
            ) : communityArtworks.length === 0 ? (
              <div className="bubble-card p-20 text-center">
                <p className="text-stone-400 font-black uppercase tracking-widest">Aucune autre œuvre trouvée pour le moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {communityArtworks.map((art) => (
                  <motion.div 
                    layout
                    key={art._id}
                    className="bubble-card overflow-hidden group border-4 border-white h-full flex flex-col"
                  >
                    <div className="aspect-video overflow-hidden relative">
                      <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute bottom-6 left-6 bg-kofi-blue text-white px-4 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">
                        Artiste {art.artistDisability}
                      </div>
                    </div>
                    <div className="p-8">
                      <h3 className="text-2xl font-black serif text-kofi-blue mb-1">{art.title}</h3>
                      <p className="text-berry-pink text-xs font-black uppercase tracking-widest mb-4">Par {art.artistName}</p>
                      <p className="text-stone-600 text-sm line-clamp-2 italic">"{art.description}"</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {isLoadingWorks && activeTab === 'stats' && (
           <div className="fixed top-24 right-10 z-50">
             <div className="bg-white/80 backdrop-blur px-6 py-3 rounded-full border-2 border-kofi-blue/20 shadow-xl flex items-center gap-3">
               <div className="w-4 h-4 rounded-full border-2 border-kofi-blue border-t-transparent animate-spin"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-kofi-blue">Chargement...</span>
             </div>
           </div>
        )}

        {activeTab === 'publish' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-3xl mx-auto p-12 bubble-card ${settings.highContrast ? 'border-white bg-black' : ''}`}
          >
            <h2 className="text-4xl font-black mb-10 serif text-kofi-blue uppercase tracking-tighter">Nouvelle Création</h2>
            
            <div className="space-y-8">
                <div className="group">
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2 group-focus-within:text-kofi-blue transition-colors">Titre de l'œuvre</label>
                  <div className="flex items-center gap-3">
                  <input 
                    type="text"
                    placeholder="Ex: Éclats de Silence"
                    aria-label="Titre de l'œuvre"
                    value={newArtwork.title}
                    onChange={(e) => setNewArtwork({...newArtwork, title: e.target.value})}
                    className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold"
                  />
                  <VoiceInputButton fieldLabel="Le titre" onResult={(text) => setNewArtwork(prev => ({ ...prev, title: text }))} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="group">
                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2">Prix (€)</label>
                    <div className="flex items-center gap-3">
                    <input 
                      type="number"
                      placeholder="0.00"
                      aria-label="Prix en euros"
                      value={newArtwork.price}
                      onChange={(e) => setNewArtwork({...newArtwork, price: e.target.value})}
                      className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold"
                    />
                    <VoiceInputButton fieldLabel="Le prix" onResult={(text) => setNewArtwork(prev => ({ ...prev, price: parsePrice(text) }))} />
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2">Salle du Musée</label>
                    <select 
                      value={newArtwork.room}
                      onChange={(e) => setNewArtwork({...newArtwork, room: e.target.value})}
                      className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold appearance-none"
                    >
                      <option value="">Choisir la salle d'exposition...</option>
                      <option value="painting">Salle Peinture</option>
                      <option value="sculpture">Salle Sculpture</option>
                    </select>
                  </div>
                </div>

               <div className="group">
                 <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2">Description</label>
                 <div className="flex items-start gap-3">
                 <textarea 
                   rows={4}
                   placeholder="Racontez l'histoire derrière cette œuvre..."
                   aria-label="Description"
                   value={newArtwork.description}
                   onChange={(e) => setNewArtwork({...newArtwork, description: e.target.value})}
                   className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold resize-none"
                 />
                 <VoiceInputButton fieldLabel="La description" onResult={(text) => setNewArtwork(prev => ({ ...prev, description: prev.description ? `${prev.description} ${text}` : text }))} />
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="group">
                   <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2 group-focus-within:text-kofi-blue transition-colors">Couleurs dominantes (Aide vocale)</label>
                   <div className="flex items-center gap-3">
                   <input 
                     type="text"
                     placeholder="Ex: Bleu poudré, beige crème..."
                     aria-label="Couleurs dominantes"
                     value={newArtwork.colors}
                     onChange={(e) => setNewArtwork({...newArtwork, colors: e.target.value})}
                     className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold"
                   />
                   <VoiceInputButton fieldLabel="Les couleurs" onResult={(text) => setNewArtwork(prev => ({ ...prev, colors: text }))} />
                   </div>
                 </div>
                 <div className="group">
                   <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2 group-focus-within:text-kofi-blue transition-colors">Formes principales (Aide vocale)</label>
                   <div className="flex items-center gap-3">
                   <input 
                     type="text"
                     placeholder="Ex: Cercles fluides, lignes courbes..."
                     aria-label="Formes principales"
                     value={newArtwork.shapes}
                     onChange={(e) => setNewArtwork({...newArtwork, shapes: e.target.value})}
                     className="w-full p-6 rounded-3xl bg-mint-bg/50 border-4 border-white outline-none focus:bg-white focus:shadow-xl transition-all font-bold"
                   />
                   <VoiceInputButton fieldLabel="Les formes" onResult={(text) => setNewArtwork(prev => ({ ...prev, shapes: text }))} />
                   </div>
                 </div>
               </div>

                <div className="group">
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-3 ml-2">Photographie de l'œuvre</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-80 rounded-[40px] bg-mint-bg/50 border-4 border-white border-dashed flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white hover:shadow-xl transition-all group-hover:border-kofi-blue/20 relative overflow-hidden"
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <div className="p-5 rounded-3xl bg-white text-stone-400 shadow-lg">
                          <ImageIcon size={32} />
                        </div>
                        <p className="text-xs font-black text-stone-400 uppercase tracking-widest">Cliquez pour ajouter une image</p>
                      </>
                    )}
                  </div>
                </div>

              <button 
                onClick={handlePublish}
                className={`w-full py-8 mt-4 rounded-[40px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl transition-all active:scale-95 ${
                  settings.highContrast ? 'bg-white text-black' : 'bg-kofi-blue text-white shadow-kofi-blue/30'
                } ${settings.extraLargeButtons ? 'h-28 text-2xl' : ''}`}
              >
                <Upload size={24} />
                {isEditing ? "Mettre à jour l'œuvre" : "Publier l'œuvre"}
              </button>
              {isEditing && (
                <button 
                  onClick={() => {
                    setIsEditing(null);
                    setNewArtwork({ title: '', description: '', price: '', room: '', colors: '', shapes: '', imageUrl: '' });
                    setImagePreview(null);
                    setActiveTab('my-works');
                  }}
                  className="w-full text-stone-400 py-4 font-black uppercase text-[10px] tracking-widest hover:text-red-500 transition-colors"
                >
                  Annuler la modification
                </button>
              )}
            </div>
          </motion.div>
        )}
      </main>

      {/* Detail Overlay */}
      {selectedArtwork && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-stone-950/80 backdrop-blur-xl"
            onClick={() => setSelectedArtwork(null)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`relative w-full max-w-6xl h-full max-h-[90vh] bg-white rounded-[60px] shadow-2xl flex flex-col md:flex-row overflow-hidden border-8 border-white ${settings.highContrast ? 'bg-black border-white text-white' : ''}`}
          >
            <div className="w-full md:w-1/2 h-64 md:h-full relative group">
              <img src={selectedArtwork.imageUrl} alt={selectedArtwork.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-12">
                <h2 className="text-5xl font-black text-white italic serif">{selectedArtwork.title}</h2>
              </div>
            </div>
            
            <div className="flex-1 p-12 overflow-y-auto scrollbar-hide">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <span className="bg-berry-pink/10 text-berry-pink px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest mb-4 inline-block">
                    {selectedArtwork.room === 'painting' ? 'Peinture' : selectedArtwork.room === 'sculpture' ? 'Sculpture' : 'Œuvre'}
                  </span>
                  <div className="text-4xl font-black text-kofi-blue">{selectedArtwork.price}€</div>
                </div>
                <button 
                  onClick={() => setSelectedArtwork(null)}
                  className="p-4 rounded-3xl bg-stone-100 text-stone-400 hover:bg-stone-200 transition-all font-black"
                >
                  FERMER
                </button>
              </div>

              <div className="space-y-12">
                <section>
                  <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-4">Histoire de l'œuvre</h4>
                  <p className="text-lg text-stone-600 leading-relaxed italic border-l-4 border-sunny-yellow pl-8">
                    {selectedArtwork.description}
                  </p>
                </section>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="bubble-card bg-mint-bg/30 p-6 border-white shadow-sm">
                    <h4 className="text-[9px] font-black text-kofi-blue/60 uppercase tracking-widest mb-2">Couleurs</h4>
                    <p className="font-bold text-stone-700">{selectedArtwork.colors || 'Non spécifié'}</p>
                  </div>
                  <div className="bubble-card bg-mint-bg/30 p-6 border-white shadow-sm">
                    <h4 className="text-[9px] font-black text-kofi-blue/60 uppercase tracking-widest mb-2">Formes</h4>
                    <p className="font-bold text-stone-700">{selectedArtwork.shapes || 'Non spécifié'}</p>
                  </div>
                </div>

                <section className="pt-8 border-t border-stone-100">
                  <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-8">Performance Commerciale</h4>
                  <div className="grid grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-sm font-black text-stone-400 uppercase tracking-tighter mb-1">Vues</div>
                      <div className="text-2xl font-black text-kofi-blue">248</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-black text-stone-400 uppercase tracking-tighter mb-1">Favoris</div>
                      <div className="text-2xl font-black text-berry-pink">14</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-black text-stone-400 uppercase tracking-tighter mb-1">Portée</div>
                      <div className="text-2xl font-black text-sunny-yellow">92%</div>
                    </div>
                  </div>
                </section>

                <div className="flex gap-4 pt-12">
                  <button 
                    onClick={() => startEditing(selectedArtwork)}
                    className="flex-1 bg-stone-900 text-white py-6 rounded-[32px] font-black uppercase text-xs tracking-widest hover:bg-black transition-all"
                  >
                    Modifier l'annonce
                  </button>
                  <button 
                    onClick={() => handlePromote(selectedArtwork)}
                    className="flex-1 border-4 border-stone-900 text-stone-900 py-6 rounded-[32px] font-black uppercase text-xs tracking-widest hover:bg-stone-50 transition-all"
                  >
                    Promouvoir
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
