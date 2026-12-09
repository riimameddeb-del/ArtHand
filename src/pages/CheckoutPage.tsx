/// <reference types="vite/client" />
import { isValidCardNumber, isValidExpiry, formatExpiryInput } from '../lib/business';
import React, { useState, useEffect, useMemo } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, ArrowLeft, Loader2, ShieldCheck, ChevronRight, ChevronLeft, CreditCard as CardIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

const stripePromise = loadStripe((import.meta as any).env?.VITE_STRIPE_PUBLIC_KEY || 'pk_test_mock');

// --- Visual Credit Card Component ---
const VisualCreditCard = ({ 
  number, name, expiry, cvc, isFlipped, brand 
}: { 
  number: string; name: string; expiry: string; cvc: string; isFlipped: boolean; brand: string 
}) => {
  return (
    <div className="relative w-full max-w-[400px] h-[240px] perspective-1000 mx-auto mb-10 overflow-visible">
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="w-full h-full relative preserve-3d"
      >
        {/* Front */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-[32px] bg-gradient-to-br from-stone-800 to-black p-8 text-white shadow-2xl border border-white/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-kofi-blue/20 blur-[100px] rounded-full -mr-32 -mt-32" />
          
          <div className="flex justify-between items-start mb-12">
            <div className="w-14 h-10 bg-sunny-yellow/20 rounded-xl border border-sunny-yellow/30 flex items-center justify-center">
              <div className="w-10 h-6 bg-sunny-yellow/30 rounded-lg" />
            </div>
            <div className="text-2xl font-black italic uppercase tracking-tighter opacity-70 serif text-berry-pink">ArtHand</div>
          </div>

          <div className="mb-8">
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest mb-1">Numéro de carte</p>
            <p className="text-xl font-mono tracking-[0.2em] font-medium">
              {number || '•••• •••• •••• ••••'}
            </p>
          </div>

          <div className="flex justify-between items-end">
            <div className="flex-1">
              <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest mb-1">Titulaire</p>
              <p className="text-sm font-mono tracking-wider font-bold uppercase truncate pr-4">
                {name || 'NOM DU TITULAIRE'}
              </p>
            </div>
            <div className="w-20">
              <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest mb-1">Expire</p>
              <p className="text-sm font-mono font-bold">
                {expiry || 'MM/AA'}
              </p>
            </div>
            {brand && (
              <div className="ml-4 uppercase font-black text-xs bg-white/10 px-3 py-1 rounded-lg border border-white/10 text-white">
                {brand}
              </div>
            )}
          </div>
        </div>

        {/* Back */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-[32px] bg-gradient-to-tr from-stone-900 to-black text-white shadow-2xl border border-white/10 [transform:rotateY(180deg)]">
          <div className="w-full h-14 bg-stone-800 mt-10 mb-8" />
          <div className="px-8 flex items-center gap-4">
            <div className="flex-1 h-12 bg-stone-700/50 rounded-xl flex items-center justify-end px-4">
               <span className="text-stone-300 font-mono italic text-[10px] tracking-tighter opacity-50">ArtHand Secure Strip</span>
            </div>
            <div className="w-16 h-12 bg-white rounded-xl flex items-center justify-center">
              <span className="text-black font-mono font-bold underline decoration-dotted">{cvc || '•••'}</span>
            </div>
          </div>
          <div className="p-8 text-center">
            <p className="text-[8px] text-stone-600 leading-relaxed uppercase tracking-widest">
              Cette carte est sécurisée par cryptage SSL 256-bit haut débit.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const CheckoutForm = ({ clientSecret, isMock }: { clientSecret: string; isMock?: boolean }) => {
  const stripe = isMock ? null : useStripe();
  const elements = isMock ? null : useElements();
  const { total, clearCart, items } = useCart();
  const { user } = useAuth();
  const { announce, visualAlert, settings } = useAccessibility();
  const navigate = useNavigate();

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [lastPaymentId, setLastPaymentId] = useState<string | null>(null);

  // Card View State
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: '',
    brand: '',
    isFlipped: false
  });

  const [simulatedData, setSimulatedData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: ''
  });

  // Cognitive One-field-at-a-time state
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
    { name: 'numéro de carte', field: 'number' },
    { name: 'nom du titulaire', field: 'name' },
    { name: 'date d\'expiration', field: 'expiry' },
    { name: 'code de sécurité', field: 'cvc' }
  ];

  const handleStripeChange = (field: string, event: any) => {
    if (field === 'number') {
      setCardData(prev => ({ ...prev, brand: event.brand || '' }));
    }
  };

  const handleSimulatedInputChange = (field: string, rawValue: string) => {
    const value = field === 'expiry' ? formatExpiryInput(rawValue) : rawValue;
    setSimulatedData(prev => ({ ...prev, [field]: value }));
    
    // Format card number for visual display
    if (field === 'number') {
      const formatted = value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setCardData(prev => ({ 
        ...prev, 
        number: formatted,
        brand: value.startsWith('4') ? 'Visa' : value.startsWith('5') ? 'Mastercard' : ''
      }));
    } else if (field === 'name') {
      setCardData(prev => ({ ...prev, name: value }));
    } else if (field === 'expiry') {
      setCardData(prev => ({ ...prev, expiry: value }));
    } else if (field === 'cvc') {
      setCardData(prev => ({ ...prev, cvc: value }));
    }
  };

  const finalizeOrder = async (paymentId: string) => {
    setIsSuccess(true);
    setLastPaymentId(paymentId);
    setOrderNumber("ORD-" + Math.random().toString(36).substring(2, 9).toUpperCase());
    clearCart();
    
    // Save order to Backend
    try {
      const token = localStorage.getItem('arthand_token');
      if (user && token) {
        await fetch('/api/orders', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            items: items.map(item => ({
              id: item.id,
              title: item.title,
              quantity: item.quantity,
              price: item.price,
              imageUrl: item.imageUrl
            })),
            total,
            stripePaymentIntentId: paymentId
          })
        });

        await fetch('/api/send-confirmation-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: user.email,
            orderId: paymentId,
            amount: total,
          }),
        });
      }
    } catch (err) {
      console.error(err);
    }

    announce("Félicitations ! Votre commande est validée.");
    setTimeout(() => navigate('/history'), 5000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isMock) {
      setIsProcessing(true);
      setErrorMessage(null);
      // Realistic simulation delay
      setTimeout(() => {
        if (!isValidCardNumber(simulatedData.number)) {
          setErrorMessage("Le numéro de carte doit contenir 16 chiffres.");
          setIsProcessing(false);
        } else if (!isValidExpiry(simulatedData.expiry)) {
          setErrorMessage("La date d'expiration doit être au format MM/AA.");
          setIsProcessing(false);
        } else if (simulatedData.number.replace(/\s/g, '').includes('4242')) {
          finalizeOrder('pi_mock_' + Date.now());
        } else {
          setErrorMessage("Carte invalide pour la simulation. Utilisez 4242 4242 4242 4242.");
          setIsProcessing(false);
        }
      }, 2000);
      return;
    }

    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardNumberElement) as any,
        billing_details: { name: cardData.name }
      }
    });

    if (error) {
      setErrorMessage(error.message || "Une erreur est survenue.");
      announce("Erreur de paiement : " + error.message);
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      finalizeOrder(paymentIntent.id);
    }
  };

  const largeInputClass = `w-full bg-stone-50 border-4 border-stone-100 rounded-[32px] font-bold text-stone-900 transition-all focus:border-kofi-blue outline-none ${settings.extraLargeButtons ? 'p-10 text-2xl h-28' : 'p-6 text-lg h-20'}`;

  if (errorMessage && !isProcessing) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 px-6">
        <div className="w-40 h-40 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-10 text-red-500 shadow-xl shadow-red-100/50">
          <AlertCircle size={70} />
        </div>
        <h2 className="text-4xl font-black text-stone-900 mb-4 uppercase serif italic">Paiement Échoué</h2>
        <div className="bg-red-50 p-10 rounded-[40px] border-4 border-red-100 max-w-lg mx-auto mb-10">
          <p className="text-red-700 font-bold leading-relaxed">
            {errorMessage}
          </p>
          <p className="mt-4 text-xs font-black uppercase text-red-400 tracking-widest">Code Erreur: SEC_PAY_FAIL</p>
        </div>
        
        <button 
          onClick={() => {
            setErrorMessage(null);
            setCurrentStep(0);
          }}
          className="bg-berry-pink text-white px-12 py-6 rounded-[40px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          Réessayer le paiement
        </button>
      </motion.div>
    );
  }

  if (isSuccess) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 px-6">
        <div className="w-40 h-40 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-10 text-white shadow-2xl shadow-green-500/30">
          <CheckCircle2 size={70} />
        </div>
        <h2 className="text-5xl font-black text-stone-900 mb-4 uppercase serif italic">Félicitations !</h2>
        <div className="bg-white p-10 rounded-[40px] shadow-2xl border-4 border-stone-50 max-w-lg mx-auto mb-10">
          <p className="text-stone-500 font-black uppercase text-[10px] tracking-widest mb-4">Numéro de Commande</p>
          <div className="text-3xl font-black text-kofi-blue mb-6 font-mono tracking-tighter">
            {orderNumber || 'TRAITEMENT EN COURS...'}
          </div>
          <p className="text-stone-500 font-bold leading-relaxed">
            Votre commande a été traitée avec succès. Un email de confirmation a été envoyé à <span className="text-berry-pink">{user?.email}</span>.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button 
            onClick={() => navigate('/history')}
            className="bg-stone-900 text-white px-10 py-5 rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-black transition-all"
          >
            Suivre ma commande
          </button>
          <button 
            onClick={() => navigate('/')}
            className="border-4 border-stone-900 text-stone-900 px-10 py-4 rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-stone-50 transition-all"
          >
            Continuer mes achats
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-12">
      <VisualCreditCard {...cardData} />

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 gap-6">
          
          {/* STEP 1: CARD NUMBER */}
          <AnimatePresence mode="wait">
            {(!settings.simplifiedUI || currentStep === 0) && (
              <motion.div 
                key="step-number"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                 <label className="text-xs font-black uppercase tracking-widest text-stone-500 ml-4 flex items-center gap-2">
                    <CardIcon size={14} /> Numéro de Carte
                 </label>
                 <div className={`${largeInputClass} flex items-center`}>
                    {isMock ? (
                      <input 
                        className="w-full bg-transparent outline-none border-none font-bold text-lg"
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        value={simulatedData.number}
                        onChange={(e) => handleSimulatedInputChange('number', e.target.value)}
                        onFocus={() => {
                          setCardData(prev => ({ ...prev, isFlipped: false }));
                          announce("Champ numéro de carte simulé. Tapez 42 42 42 42.");
                        }}
                      />
                    ) : (
                      <CardNumberElement 
                        className="w-full" 
                        onChange={(e) => handleStripeChange('number', e)}
                        onFocus={() => {
                          setCardData(prev => ({ ...prev, isFlipped: false }));
                          announce("Champ numéro de carte.");
                        }}
                        options={{ style: { base: { fontSize: '18px', fontWeight: '700' } } }}
                      />
                    )}
                 </div>
              </motion.div>
            )}

            {/* STEP 2: NAME */}
            {(!settings.simplifiedUI || currentStep === 1) && (
              <motion.div 
                key="step-name"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                 <label className="text-xs font-black uppercase tracking-widest text-stone-500 ml-4">Nom du titulaire</label>
                 <input 
                  type="text" 
                  placeholder="NOM DU TITULAIRE"
                  value={isMock ? simulatedData.name : cardData.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (isMock) handleSimulatedInputChange('name', val);
                    else setCardData(prev => ({ ...prev, name: val }));
                    if (val.length % 3 === 0) announce(val);
                  }}
                  onFocus={() => {
                    setCardData(prev => ({ ...prev, isFlipped: false }));
                    announce("Champ nom du titulaire. Tapez votre nom.");
                  }}
                  className={largeInputClass}
                 />
              </motion.div>
            )}

            {/* STEP 3: EXPIRY & CVC */}
            {(!settings.simplifiedUI || currentStep === 2) && (
              <motion.div 
                key="step-expiry"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-2 gap-6"
              >
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-stone-500 ml-4">Expiration</label>
                  <div className={largeInputClass}>
                    {isMock ? (
                      <input 
                        className="w-full bg-transparent outline-none border-none font-bold text-lg"
                        placeholder="MM/AA"
                        maxLength={5}
                        value={simulatedData.expiry}
                        onChange={(e) => handleSimulatedInputChange('expiry', e.target.value)}
                        onFocus={() => announce("Date d'expiration simulée. Format mois mois slash année année.")}
                      />
                    ) : (
                      <CardExpiryElement 
                        onChange={(e) => setCardData(prev => ({ ...prev, expiry: e.complete ? 'VALID' : '' }))} 
                        onFocus={() => announce("Date d'expiration. Format mois mois année année.")}
                        options={{ style: { base: { fontSize: '18px', fontWeight: '700' } } }}
                      />
                    )}
                  </div>
                </div>
                {!settings.simplifiedUI && (
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-stone-500 ml-4">CVV</label>
                    <div className={largeInputClass}>
                      {isMock ? (
                        <input 
                          className="w-full bg-transparent outline-none border-none font-bold text-lg"
                          placeholder="123"
                          maxLength={3}
                          value={simulatedData.cvc}
                          onChange={(e) => handleSimulatedInputChange('cvc', e.target.value)}
                          onFocus={() => {
                            setCardData(prev => ({ ...prev, isFlipped: true }));
                            announce("Code de sécurité simulé. La carte s'est retournée.");
                          }}
                          onBlur={() => setCardData(prev => ({ ...prev, isFlipped: false }))}
                        />
                      ) : (
                        <CardCvcElement 
                          onFocus={() => {
                            setCardData(prev => ({ ...prev, isFlipped: true }));
                            announce("Code de sécurité. La carte s'est retournée sur le dos.");
                          }}
                          onBlur={() => setCardData(prev => ({ ...prev, isFlipped: false }))}
                          onChange={(e) => setCardData(prev => ({ ...prev, cvc: e.complete ? '•••' : '' }))}
                          options={{ style: { base: { fontSize: '18px', fontWeight: '700' } } }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 4: CVC ONLY FOR COGNITIVE STEP */}
            {(settings.simplifiedUI && currentStep === 3) && (
              <motion.div 
                key="step-cvc"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                 <label className="text-xs font-black uppercase tracking-widest text-stone-500 ml-4">Code CVC (Dos de la carte)</label>
                 <div className={largeInputClass}>
                    {isMock ? (
                      <input 
                        className="w-full bg-transparent outline-none border-none font-bold text-lg"
                        placeholder="123"
                        maxLength={3}
                        value={simulatedData.cvc}
                        onChange={(e) => handleSimulatedInputChange('cvc', e.target.value)}
                        onFocus={() => {
                          setCardData(prev => ({ ...prev, isFlipped: true }));
                          announce("Code de sécurité simulé. La carte s'est retournée.");
                        }}
                      />
                    ) : (
                      <CardCvcElement 
                        onFocus={() => {
                          setCardData(prev => ({ ...prev, isFlipped: true }));
                          announce("Code de sécurité. La carte s'est retournée pour montrer le dos.");
                        }}
                        onChange={(e) => setCardData(prev => ({ ...prev, cvc: e.complete ? '•••' : '' }))}
                        options={{ style: { base: { fontSize: '18px', fontWeight: '700' } } }}
                      />
                    )}
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation for Cognitive Mode */}
        {settings.simplifiedUI && (
          <div className="flex justify-between items-center bg-stone-50 p-6 rounded-[32px] border-4 border-stone-100">
             <button
              type="button"
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              onMouseEnter={() => announce("Précédent")}
              aria-label="Étape précédente"
              className="p-6 rounded-full bg-stone-200 text-stone-500 disabled:opacity-30 active:scale-90 transition-transform"
             >
                <ChevronLeft size={32} />
             </button>
             <span className="font-black text-stone-500 uppercase tracking-widest text-sm">Étape {currentStep + 1} / {steps.length}</span>
             {currentStep < steps.length - 1 ? (
               <button
                type="button"
                onClick={() => {
                  setCurrentStep(prev => prev + 1);
                  announce("Suivant : tapez votre " + steps[currentStep+1].name);
                }}
                onMouseEnter={() => announce("Suivant")}
                aria-label="Étape suivante"
                className="p-6 rounded-full bg-kofi-blue text-white shadow-xl shadow-kofi-blue/20 active:scale-90 transition-transform"
               >
                  <ChevronRight size={32} />
               </button>
             ) : (
               <div className="w-20" /> 
             )}
          </div>
        )}

        {(!settings.simplifiedUI || currentStep === steps.length - 1) && (
          <button
            type="submit"
            disabled={(!isMock && !stripe) || isProcessing}
            onMouseEnter={() => announce("Bouton payer " + total + " euros")}
            className={`w-full py-8 rounded-[48px] font-black uppercase tracking-[0.3em] shadow-2xl flex items-center justify-center gap-4 transition-all active:scale-95 disabled:opacity-50 ${
              settings.highContrast ? 'bg-white text-black' : 'bg-berry-pink text-white shadow-berry-pink/30'
            } ${settings.extraLargeButtons ? 'h-32 text-2xl' : 'text-xl'}`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" size={32} />
                Traitement...
              </>
            ) : (
              <>
                Confirmer {total}€
              </>
            )}
          </button>
        )}

        <div className="flex items-center justify-center gap-3 pt-6 group">
          <ShieldCheck size={24} className="text-green-500 group-hover:scale-110 transition-transform" />
          <span className="text-[11px] font-black uppercase text-stone-500 tracking-[0.25em]">Paiement sécurisé SSL 256-bit</span>
        </div>
      </form>
    </div>
  );
};

export const CheckoutPage = () => {
  const { items, total } = useCart();
  const { settings, announce } = useAccessibility();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (items.length > 0) {
      fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      })
      .then(res => res.json())
      .then(data => {
        setClientSecret(data.clientSecret);
        setIsMock(!!data.isMock);
        if (data.isMock) {
          console.warn("Using mock Stripe flow because keys are missing.");
        }
      })
      .catch(err => {
        console.error(err);
        // Fallback to mock locally if API fails completely
        setClientSecret("pi_local_fallback_" + Date.now());
        setIsMock(true);
      });
    }
  }, [items.length, total]);

  if (items.length === 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-center ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
        <h2 className="text-4xl font-black mb-8 text-kofi-blue uppercase serif">Votre panier est vide</h2>
        <button onClick={() => navigate('/')} className="bg-berry-pink text-white px-12 py-6 rounded-[40px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">Retourner à la boutique</button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-24 overflow-x-hidden transition-colors duration-500 ${settings.highContrast ? 'bg-black text-white' : 'bg-mint-bg'}`}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <button 
          onClick={() => navigate(-1)}
          onMouseEnter={() => announce("Retour à la page précédente")}
          className="flex items-center gap-3 text-stone-500 font-black tracking-widest mb-16 hover:text-berry-pink transition-all group"
        >
          <div className="p-3 bg-white rounded-full shadow-lg group-hover:bg-berry-pink group-hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </div>
          RETOUR
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* LEFT COLUMN: Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <h1 className="text-7xl font-black tracking-tighter mb-12 uppercase text-stone-900 leading-[0.8] serif">
              Finaliser<br/>
              <span className="text-berry-pink">l'Achat</span>
            </h1>
            
            <div className="space-y-6">
              {items.map(item => (
                  <div className="flex items-center justify-between bg-white p-7 rounded-[40px] border-4 border-white shadow-2xl shadow-stone-200/50">
                    <div className="flex items-center gap-8">
                      <div className="relative group">
                        <img src={item.imageUrl} alt={item.title} className="w-24 h-24 rounded-[32px] object-cover shadow-lg" />
                        <span className="absolute -top-3 -right-3 bg-sunny-yellow text-stone-900 w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-4 border-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div>
                        <p className="font-black text-xl uppercase text-kofi-blue leading-none mb-2">{item.title}</p>
                        <div className="flex items-center gap-3">
                          <p className="text-stone-500 text-[10px] font-black uppercase tracking-widest">{item.price}€ / unité</p>
                          <div className="w-1.5 h-1.5 rounded-full bg-stone-200" />
                          <p className="text-berry-pink text-[10px] font-black uppercase tracking-widest">Sous-total: {item.price * item.quantity}€</p>
                        </div>
                      </div>
                    </div>
                    <p className="font-black text-2xl text-stone-900 serif italic">{item.price * item.quantity}€</p>
                  </div>
              ))}

              <div className="mt-12 p-10 bg-stone-900 rounded-[50px] text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-6 opacity-40">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Total Articles</span>
                    <span className="font-bold text-lg">{items.reduce((acc, i) => acc + i.quantity, 0)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-10 opacity-40">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Service livraison</span>
                    <span className="font-black text-sunny-yellow tracking-tighter">OFFERT</span>
                  </div>
                  <div className="pt-10 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-berry-pink block mb-2">Montant Final</span>
                      <span className="text-6xl font-black serif italic tracking-tighter">{total}€</span>
                    </div>
                    <div className="hidden sm:block w-20 h-20 border-4 border-white/10 rounded-full flex items-center justify-center">
                       <CheckCircle2 size={32} className="text-white/20" />
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-berry-pink/10 blur-[100px] -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-kofi-blue/10 blur-[80px] -ml-24 -mb-24" />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Form */}
          <div className="lg:col-span-7">
            <div className={`p-12 rounded-[70px] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.15)] border-4 transition-all duration-700 ${
              settings.highContrast ? 'bg-black border-white' : 'bg-white border-white'
            }`}>
              <div className="flex items-center justify-between mb-16">
                 <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[32px] bg-stone-50 flex items-center justify-center text-stone-500 shadow-inner">
                      <CardIcon size={40} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black uppercase tracking-tight serif italic">Paiement</h3>
                      <p className="text-stone-500 text-xs font-black uppercase tracking-[0.2em] mt-1">Transaction 100% Cryptée</p>
                    </div>
                 </div>
                 <div className="hidden sm:flex gap-3 opacity-20">
                    <div className="w-12 h-8 bg-stone-200 rounded-lg"></div>
                    <div className="w-12 h-8 bg-stone-200 rounded-lg"></div>
                 </div>
              </div>

              {clientSecret ? (
                isMock ? (
                  <CheckoutForm clientSecret={clientSecret} isMock={true} />
                ) : (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm clientSecret={clientSecret} />
                  </Elements>
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-32 text-center">
                  <div className="relative">
                    <Loader2 className="animate-spin text-stone-100" size={80} />
                    <Loader2 className="animate-spin text-kofi-blue absolute inset-0 opacity-40 blur-sm" size={80} />
                  </div>
                  <p className="mt-10 text-stone-300 font-black uppercase tracking-[0.3em] text-xs">Connexion à la banque...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
