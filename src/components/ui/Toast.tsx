'use client';

import { useToastStore } from '@/services/toast';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS = {
  success: 'bg-success/10 text-success-dark border-success/20',
  error: 'bg-error/10 text-error-dark border-error/20',
  info: 'bg-primary/10 text-primary-700 border-primary/20',
  warning: 'bg-warning/10 text-warning-dark border-warning/20',
};

export function Toaster() {
  const { toasts } = useToastStore();

  return (
    <AnimatePresence>
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[380px] max-w-full pointer-events-none">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} />
        ))}
      </div>
    </AnimatePresence>
  );
}

function Toast({ toast }: { toast: { id: string; type: 'success' | 'error' | 'info' | 'warning'; title: string; message?: string } }) {
  const { removeToast } = useToastStore();
  const Icon = ICONS[toast.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 120, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 120, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border shadow-elevation-3 backdrop-blur-sm pointer-events-auto',
        COLORS[toast.type]
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="flex-shrink-0 mt-0.5">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-body-sm text-text-primary">{toast.title}</p>
        {toast.message && <p className="text-body-sm text-text-tertiary mt-0.5">{toast.message}</p>}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="flex-shrink-0 p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-white/50 transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export function toast(options: { type: 'success' | 'error' | 'info' | 'warning'; title: string; message?: string; duration?: number }) {
  const { addToast } = useToastStore.getState();
  addToast(options);
}