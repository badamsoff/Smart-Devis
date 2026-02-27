'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertCircle, X, Info, AlertTriangle } from 'lucide-react'
import { useEffect, useState, createContext, useContext, useCallback, useRef } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: string
  type: ToastType
  message: string
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

const TOAST_DURATION = 5000

function ToastItem({ t, onRemove }: { t: Toast, onRemove: (id: string) => void }) {
  const styles = {
    success: 'bg-emerald-500/95 border-emerald-400/50 text-white',
    error: 'bg-red-500/95 border-red-400/50 text-white',
    info: 'bg-sky-500/95 border-sky-400/50 text-white',
    warning: 'bg-amber-500/95 border-amber-400/50 text-white'
  }

  const icons = {
    success: <CheckCircle2 size={18} className="shrink-0" />,
    error: <AlertCircle size={18} className="shrink-0" />,
    info: <Info size={18} className="shrink-0" />,
    warning: <AlertTriangle size={18} className="shrink-0" />
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.9, filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.9, x: 50, filter: 'blur(10px)', transition: { duration: 0.2 } }}
      className={`
        relative overflow-hidden flex items-center gap-4 px-6 py-5 rounded-2xl shadow-2xl border backdrop-blur-xl
        ${styles[t.type]}
      `}
    >
      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
        {icons[t.type]}
      </div>
      <p className="flex-grow font-bold text-sm leading-tight pr-2">{t.message}</p>
      <button 
        onClick={() => onRemove(t.id)}
        className="flex-shrink-0 p-1.5 hover:bg-white/20 rounded-xl transition-all active:scale-90"
      >
        <X size={16} />
      </button>
      
      {/* Progress Bar */}
      <motion.div 
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: TOAST_DURATION / 1000, ease: 'linear' }}
        className="absolute bottom-0 left-0 h-1 bg-white/30"
      />
    </motion.div>
  )
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { id, type, message }])
    setTimeout(() => removeToast(id), TOAST_DURATION)
  }, [removeToast])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-4 w-full max-w-[400px]">
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <ToastItem key={t.id} t={t} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
