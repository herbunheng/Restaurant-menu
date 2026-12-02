import type { TelegramWebAppUser } from '@restaurant-menu/shared'

interface TelegramInsets {
  top?: number
  bottom?: number
  left?: number
  right?: number
}

interface TelegramWebAppInstance {
  initData?: string
  initDataUnsafe?: {
    user?: TelegramWebAppUser
  }
  colorScheme?: 'light' | 'dark'
  platform?: string
  isFullscreen?: boolean
  isVerticalSwipesEnabled?: boolean
  safeAreaInset?: TelegramInsets
  contentSafeAreaInset?: TelegramInsets
  ready?: () => void
  expand?: () => void
  requestFullscreen?: () => void
  disableVerticalSwipes?: () => void
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void
  }
  onEvent?: (eventType: string, callback: () => void) => void
}

function getTelegramInstance(): TelegramWebAppInstance | undefined {
  if (!import.meta.client) return undefined
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebAppInstance } }).Telegram?.WebApp
}

function hasTelegramLaunchParams(): boolean {
  if (!import.meta.client) return false
  if (window.location.hash.includes('tgWebApp')) return true
  try {
    return Boolean(sessionStorage.getItem('__telegram__initParams'))
  } catch {
    return false
  }
}

/**
 * Telegram Mini App (WebApp) composable
 * រកឃើញ Telegram ភ្លាមៗ, បើក Fullscreen, បិទការអូសបិទ (Vertical Swipes) និងគណនា Safe Area
 */
export function useTelegramWebApp() {
  const isTelegram = useState<boolean>('tma-is-telegram', () => false)
  const telegramUser = useState<TelegramWebAppUser | null>('tma-user', () => null)
  const telegramInitData = useState<string>('tma-init-data', () => '')
  const telegramColorScheme = useState<'light' | 'dark'>('tma-color-scheme', () => 'light')
  const telegramTopInset = useState<number>('tma-top-inset', () => 0)
  const telegramBottomInset = useState<number>('tma-bottom-inset', () => 0)
  const isInitialized = useState<boolean>('tma-initialized', () => false)
  const colorMode = useColorMode()

  const telegramDisplayName = computed(() => {
    const u = telegramUser.value
    if (!u) return ''
    return [u.first_name, u.last_name].filter(Boolean).join(' ').trim()
  })

  function syncInsets(tg: TelegramWebAppInstance) {
    const safeTop = tg.safeAreaInset?.top ?? 0
    const contentTop = tg.contentSafeAreaInset?.top ?? 0
    telegramTopInset.value = safeTop + contentTop

    const safeBottom = tg.safeAreaInset?.bottom ?? 0
    const contentBottom = tg.contentSafeAreaInset?.bottom ?? 0
    telegramBottomInset.value = safeBottom + contentBottom
  }

  function syncFromWebApp(tg: TelegramWebAppInstance) {
    telegramUser.value = tg.initDataUnsafe?.user ?? null
    telegramInitData.value = tg.initData ?? ''
    const scheme = tg.colorScheme === 'dark' ? 'dark' : 'light'
    telegramColorScheme.value = scheme
    colorMode.preference = scheme
    syncInsets(tg)
  }

  function attachWebApp(tg: TelegramWebAppInstance) {
    tg.ready?.()
    tg.expand?.()

    try {
      tg.disableVerticalSwipes?.()
    } catch {
      // Older Telegram clients (<7.7) do not support disableVerticalSwipes
    }

    try {
      tg.requestFullscreen?.()
    } catch {
      // Older Telegram clients (<8.0) or desktop platforms fallback to expand()
    }

    syncFromWebApp(tg)

    if (!isInitialized.value) {
      isInitialized.value = true
      tg.onEvent?.('themeChanged', () => syncFromWebApp(tg))
      tg.onEvent?.('safeAreaChanged', () => syncInsets(tg))
      tg.onEvent?.('contentSafeAreaChanged', () => syncInsets(tg))
      tg.onEvent?.('fullscreenChanged', () => syncInsets(tg))
    }
  }

  function initTelegramWebApp(): boolean {
    if (!import.meta.client) return false

    const tg = getTelegramInstance()
    const hasWebAppData = Boolean(tg && (tg.initData || tg.initDataUnsafe?.user))
    const hasLaunchHint = hasTelegramLaunchParams()
    const connected = hasWebAppData || hasLaunchHint

    isTelegram.value = connected

    if (hasWebAppData && tg) {
      attachWebApp(tg)
      return true
    }

    // If launched inside Telegram while external SDK script is still downloading, wait briefly and bind once ready
    if (hasLaunchHint && !isInitialized.value) {
      let attempts = 0
      const timer = window.setInterval(() => {
        attempts += 1
        const loadedTg = getTelegramInstance()
        if (loadedTg && (loadedTg.initData || loadedTg.initDataUnsafe?.user)) {
          window.clearInterval(timer)
          isTelegram.value = true
          attachWebApp(loadedTg)
        } else if (attempts >= 100) {
          window.clearInterval(timer)
        }
      }, 50)
    }

    return connected
  }

  function hapticImpact(style: 'light' | 'medium' | 'heavy' = 'light') {
    try {
      getTelegramInstance()?.HapticFeedback?.impactOccurred?.(style)
    } catch {
      // Ignore if HapticFeedback is unavailable
    }
  }

  function hapticNotify(type: 'success' | 'warning' | 'error' = 'success') {
    try {
      getTelegramInstance()?.HapticFeedback?.notificationOccurred?.(type)
    } catch {
      // Ignore if HapticFeedback is unavailable
    }
  }

  return {
    isTelegram,
    telegramUser,
    telegramInitData,
    telegramColorScheme,
    telegramTopInset,
    telegramBottomInset,
    telegramDisplayName,
    initTelegramWebApp,
    hapticImpact,
    hapticNotify
  }
}
