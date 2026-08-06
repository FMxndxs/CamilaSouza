import { useAuthModalStore } from '@/lib/store/authModalStore'

function reset() {
  useAuthModalStore.setState({ isOpen: false, defaultTab: 'login', pendingAction: null })
}

describe('authModalStore', () => {
  beforeEach(reset)

  it('openModal sets isOpen, defaultTab and pendingAction', () => {
    const fn = jest.fn()
    useAuthModalStore.getState().openModal('signup', { fn })
    const state = useAuthModalStore.getState()
    expect(state.isOpen).toBe(true)
    expect(state.defaultTab).toBe('signup')
    expect(state.pendingAction?.fn).toBe(fn)
  })

  it('defaults defaultTab to login when omitted', () => {
    useAuthModalStore.getState().openModal()
    expect(useAuthModalStore.getState().defaultTab).toBe('login')
  })

  it('closeModal sets isOpen to false', () => {
    useAuthModalStore.getState().openModal('login')
    useAuthModalStore.getState().closeModal()
    expect(useAuthModalStore.getState().isOpen).toBe(false)
  })

  it('executePendingAction calls the function and clears it', () => {
    const fn = jest.fn()
    useAuthModalStore.getState().openModal('login', { fn })
    useAuthModalStore.getState().executePendingAction()
    expect(fn).toHaveBeenCalledTimes(1)
    expect(useAuthModalStore.getState().pendingAction).toBeNull()
  })

  it('clearPendingAction clears without calling the function', () => {
    const fn = jest.fn()
    useAuthModalStore.getState().openModal('login', { fn })
    useAuthModalStore.getState().clearPendingAction()
    expect(fn).not.toHaveBeenCalled()
    expect(useAuthModalStore.getState().pendingAction).toBeNull()
  })
})
