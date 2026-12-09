import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const NotificationSystem: React.FC = () => {
  const { notifications, removeNotification } = useAccessibility();

  return (
    <div role="status" aria-live="polite" className="fixed top-24 left-4 right-4 sm:left-auto sm:right-8 z-[200] flex flex-col items-end gap-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ 
              opacity: 1, 
              x: 0, 
              scale: 1,
              ...(n.shouldShake ? {
                x: [0, -10, 10, -10, 10, 0],
                transition: { duration: 0.5, repeat: 2 }
              } : {})
            }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`pointer-events-auto p-4 rounded-3xl shadow-2xl flex items-center gap-4 min-w-[300px] border-4 border-white ${
              n.type === 'success' ? 'bg-green-500 text-white shadow-green-500/30' :
              n.type === 'error' ? 'bg-red-500 text-white shadow-red-500/30' :
              'bg-kofi-blue text-white shadow-kofi-blue/30'
            } ${n.shouldShake ? 'animate-vibrate' : ''}`}
          >
            {n.type === 'success' && <CheckCircle size={24} />}
            {n.type === 'error' && <AlertCircle size={24} />}
            {n.type === 'info' && <Bell size={24} />}
            
            <p className="flex-1 font-black text-sm uppercase tracking-tight">{n.message}</p>
            
            <button onClick={() => removeNotification(n.id)} className="p-1 hover:bg-white/20 rounded-full">
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
