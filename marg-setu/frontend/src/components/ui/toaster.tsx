'use client';

import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { RootState, AppDispatch } from '@/store';
import { clearToast } from '@/store/slices/uiSlice';

const icons = {
  success: { Icon: CheckCircle, className: 'text-green-500' },
  error: { Icon: XCircle, className: 'text-red-500' },
  info: { Icon: Info, className: 'text-blue-500' },
  warning: { Icon: AlertTriangle, className: 'text-yellow-500' },
};

export function Toaster() {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useSelector((s: RootState) => s.ui);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => dispatch(clearToast()), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!toast) return null;

  const { Icon, className } = icons[toast.type];

  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      <AnimatePresence>
        <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl glass border border-white/15 shadow-2xl max-w-sm">
          <Icon className={`w-5 h-5 flex-shrink-0 ${className}`} />
          <p className="text-sm flex-1">{toast.message}</p>
          <button onClick={() => dispatch(clearToast())} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
