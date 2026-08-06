'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Modal } from '@/components/ui/Modal'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'

export type AuthTab = 'login' | 'signup' | 'forgot'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  defaultTab?: AuthTab
}

const TITLES: Record<AuthTab, string> = {
  login: 'Entrar na sua conta',
  signup: 'Criar nova conta',
  forgot: 'Recuperar senha',
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>(defaultTab)
  const reduced = useReducedMotion()

  function handleSuccess() {
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={TITLES[tab]}>
      {tab !== 'forgot' && (
        <div className="relative mb-5 flex rounded-xl bg-sand-200/50 p-1">
          {(['login', 'signup'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-label={t === 'login' ? 'Aba Entrar' : 'Aba Cadastro'}
              className={`relative z-10 flex-1 rounded-lg py-2 font-body text-sm transition-colors ${
                tab === t ? 'text-cream-50' : 'text-forest-800/70 hover:text-forest-800'
              }`}
            >
              {tab === t && (
                <motion.span
                  layoutId="auth-tab-bg"
                  className="absolute inset-0 -z-10 rounded-lg bg-sage-600"
                  transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                />
              )}
              {t === 'login' ? 'Entrar' : 'Cadastro'}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        <motion.div
          key={tab}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0.06 : 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === 'login' && (
            <LoginForm onSuccess={handleSuccess} onForgotPassword={() => setTab('forgot')} />
          )}
          {tab === 'signup' && <SignupForm onSuccess={handleSuccess} />}
          {tab === 'forgot' && <ForgotPasswordForm onBack={() => setTab('login')} />}
        </motion.div>
      </AnimatePresence>
    </Modal>
  )
}
