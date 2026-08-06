'use client'

import { useEffect } from 'react'
import { AuthModal } from './AuthModal'
import { useAuthModalStore } from '@/lib/store/authModalStore'
import { useAuth } from '@/hooks/useAuth'

/**
 * Provider global que renderiza o AuthModal e observa mudanças de estado de
 * autenticação para executar a ação pendente após login/cadastro bem-sucedido.
 */
export function AuthModalProvider() {
  const { isOpen, defaultTab, closeModal, executePendingAction, clearPendingAction } =
    useAuthModalStore()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      closeModal()
      executePendingAction()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  function handleClose() {
    clearPendingAction()
    closeModal()
  }

  return <AuthModal isOpen={isOpen} onClose={handleClose} defaultTab={defaultTab} />
}
