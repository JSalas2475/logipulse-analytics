import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { KeyRound, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../ui/Toast'

/**
 * CanvasOtpModal — escucha INSERT en `canvas_otp_requests` via Supabase
 * Realtime. Cuando llega un request del servicio `flow-canvas-sync`, abre
 * el modal donde el usuario teclea el código OTP. Al submit hace INSERT
 * en `canvas_otp_responses` → el servicio lo lee y continúa el login.
 *
 * Solo se monta para el usuario dueño (gated en PersonalIndex por email).
 */
export default function CanvasOtpModal({ userId }) {
  const toast = useToast()
  const [request, setRequest] = useState(null)
  const [otp, setOtp]         = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef(null)

  // Suscripción Realtime
  useEffect(() => {
    if (!userId) return

    // Buscar si ya hay un request pendiente al montar (por si el usuario
    // refresca con un sync en curso)
    const fetchPending = async () => {
      const { data } = await supabase
        .from('canvas_otp_requests')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (data) setRequest(data)
    }
    fetchPending()

    const channel = supabase
      .channel(`canvas-otp-${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'canvas_otp_requests', filter: `user_id=eq.${userId}` },
        (payload) => {
          if (payload.new.status === 'pending') {
            setRequest(payload.new)
            setOtp('')
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'canvas_otp_requests', filter: `user_id=eq.${userId}` },
        (payload) => {
          // Si el request actual fue resuelto/cancelado/timeout, cerrar modal
          if (request && payload.new.id === request.id && payload.new.status !== 'pending') {
            setRequest(null)
          }
        },
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId, request?.id])

  // Auto-focus input al abrir
  useEffect(() => {
    if (request) setTimeout(() => inputRef.current?.focus(), 100)
  }, [request])

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!otp.trim() || !request) return

    setSubmitting(true)
    const { error } = await supabase
      .from('canvas_otp_responses')
      .insert({ request_id: request.id, code: otp.trim() })

    if (error) {
      toast.error('No se pudo enviar el OTP')
      setSubmitting(false)
      return
    }

    toast.success('OTP enviado — canvas-sync continúa el login')
    setSubmitting(false)
    setRequest(null)
    setOtp('')
  }

  const handleCancel = async () => {
    if (!request) return
    await supabase
      .from('canvas_otp_requests')
      .update({ status: 'cancelled', resolved_at: new Date().toISOString() })
      .eq('id', request.id)
    setRequest(null)
    setOtp('')
  }

  return (
    <AnimatePresence>
      {request && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && handleCancel()}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-bg-secondary border border-border rounded-2xl shadow-modal w-full max-w-sm p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent-light flex items-center justify-center">
                  <KeyRound size={18} className="text-accent" />
                </div>
                <div>
                  <h3 className="text-text-primary font-bold text-sm">
                    Canvas necesita tu OTP
                  </h3>
                  <p className="text-text-muted text-xs mt-0.5">
                    {request.hint ?? 'Código de 6 dígitos'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancel}
                className="w-7 h-7 rounded-full text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors flex items-center justify-center"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                pattern="\d*"
                maxLength={8}
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center text-2xl tracking-[0.5em] font-bold py-4 rounded-xl bg-bg-tertiary border border-border text-text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 btn-secondary"
                  disabled={submitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting || otp.length < 4}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting
                    ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : 'Enviar'}
                </button>
              </div>
            </form>

            <p className="text-text-muted text-[10px] text-center mt-4 leading-relaxed">
              Una vez que envíes el código, Microsoft confiará en este dispositivo
              por 30-90 días y la sincronización correrá sola.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
