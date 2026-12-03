import type {
  Staff,
  TelegramRole,
  TelegramVerifyResult,
  TelegramWebAppUser
} from '@restaurant-menu/shared'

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
  isClosingConfirmationEnabled?: boolean
  safeAreaInset?: TelegramInsets
  contentSafeAreaInset?: TelegramInsets
  ready?: () => void
  expand?: () => void
  requestFullscreen?: () => void
  disableVerticalSwipes?: () => void
  enableClosingConfirmation?: () => void
  disableClosingConfirmation?: () => void
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void
  }
  onEvent?: (eventType: string, callback: () => void) => void
}

const ROLE_CACHE_KEY = 'tma_role_cache_v1'

interface CachedTelegramSession {
  userId: number
  role: TelegramRole
  staff: Staff | null
  user: TelegramWebAppUser | null
  reason?: string
  updatedAt: number
}

function getTelegramInstance(): TelegramWebAppInstance | undefined {
  if (!import.meta.client) return undefined
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebAppInstance } }).Telegram?.WebApp
}

/**
 * Extracts raw initData & user synchronously at 0ms from URL hash or sessionStorage
 * before external telegram-web-app.js finishes downloading.
 */
function extractLaunchPayload(): { hasHint: boolean, initData: string, user: TelegramWebAppUser | null } {
  if (!import.meta.client) {
    return { hasHint: false, initData: '', user: null }
  }

  let rawInitData = ''
  let hasHint = false

  if (window.location.hash.includes('tgWebApp')) {
    hasHint = true
    try {
      const hashParams = new URLSearchParams(window.location.hash.slice(1))
      rawInitData = hashParams.get('tgWebAppData') ?? ''
    } catch {
      // Ignore malformed hash
    }
  }

  if (!rawInitData) {
    try {
      const stored = sessionStorage.getItem('__telegram__initParams')
      if (stored) {
        const parsed = JSON.parse(stored) as { tgWebAppData?: string }
        rawInitData = parsed.tgWebAppData ?? ''
        // Only treat as Telegram hint if there is actual initData in storage
        if (rawInitData) {
          hasHint = true
        }
      }
    } catch {
      // Ignore storage parse error
    }
  }

  if (rawInitData && !rawInitData.includes('&') && rawInitData.includes('%26')) {
    try {
      rawInitData = decodeURIComponent(rawInitData)
    } catch {
      // Ignore malformed URI encoding
    }
  }

  let parsedUser: TelegramWebAppUser | null = null
  if (rawInitData) {
    try {
      const dataParams = new URLSearchParams(rawInitData)
      const userJson = dataParams.get('user')
      if (userJson) {
        parsedUser = JSON.parse(userJson) as TelegramWebAppUser
      }
    } catch {
      // Ignore malformed user JSON
    }
  }

  return { hasHint, initData: rawInitData, user: parsedUser }
}

/**
 * Telegram Mini App (WebApp) composable
 * ចាប់ User Info & Role ភ្លាមៗ (0ms) ពី URL/Cache រួចផ្ទៀងផ្ទាត់តាម Background ដោយមិនរាំងស្ទះការបើក App
 */
export function useTelegramWebApp() {
  const isTelegram = useState<boolean>('tma-is-telegram', () => false)
  const telegramUser = useState<TelegramWebAppUser | null>('tma-user', () => null)
  const telegramInitData = useState<string>('tma-init-data', () => '')
  const telegramColorScheme = useState<'light' | 'dark'>('tma-color-scheme', () => 'light')
  const telegramTopInset = useState<number>('tma-top-inset', () => 0)
  const telegramBottomInset = useState<number>('tma-bottom-inset', () => 0)
  const isInitialized = useState<boolean>('tma-initialized', () => false)

  const telegramRole = useState<TelegramRole>('tma-role', () => 'customer')
  const staffProfile = useState<Staff | null>('tma-staff-profile', () => null)
  const isRoleVerified = useState<boolean>('tma-role-verified', () => false)
  const isVerifyingRole = useState<boolean>('tma-verifying-role', () => false)
  const roleVerifyReason = useState<string>('tma-role-reason', () => '')

  const colorMode = useColorMode()
  const { $api } = useApi()
  const { user: authUser } = useAuth()

  const effectiveStaffProfile = computed<Staff | null>(() => staffProfile.value ?? authUser.value?.staffProfile ?? null)
  const isStaff = computed(() =>
    (telegramRole.value === 'staff' && Boolean(staffProfile.value)) || Boolean(authUser.value?.staffProfile)
  )
  const isMiniAppUI = computed(() =>
    isTelegram.value || Boolean(authUser.value?.email?.endsWith('@telegram.local'))
  )

  const telegramDisplayName = computed(() => {
    const u = telegramUser.value
    if (!u) return ''
    return [u.first_name, u.last_name].filter(Boolean).join(' ').trim()
  })

  function restoreCachedRole(userId?: number) {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(ROLE_CACHE_KEY)
      if (!raw) return
      const cached = JSON.parse(raw) as CachedTelegramSession
      if (userId && cached.userId !== userId) return
      if (!telegramUser.value && cached.user) {
        telegramUser.value = cached.user
      }
      telegramRole.value = cached.role
      staffProfile.value = cached.staff ?? null
      roleVerifyReason.value = cached.reason ?? ''
    } catch {
      // Ignore cache error
    }
  }

  function saveCachedRole(userId: number | undefined, res: TelegramVerifyResult) {
    if (!import.meta.client || !userId) return
    try {
      const payload: CachedTelegramSession = {
        userId,
        role: res.role,
        staff: res.staff ?? null,
        user: res.user ?? telegramUser.value,
        reason: res.reason ?? '',
        updatedAt: Date.now()
      }
      localStorage.setItem(ROLE_CACHE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage error
    }
  }

  function syncInsets(tg: TelegramWebAppInstance) {
    const safeTop = tg.safeAreaInset?.top ?? 0
    const contentTop = tg.contentSafeAreaInset?.top ?? 0
    telegramTopInset.value = safeTop + contentTop

    const safeBottom = tg.safeAreaInset?.bottom ?? 0
    const contentBottom = tg.contentSafeAreaInset?.bottom ?? 0
    telegramBottomInset.value = safeBottom + contentBottom
  }

  function syncFromWebApp(tg: TelegramWebAppInstance) {
    if (tg.initDataUnsafe?.user) {
      telegramUser.value = tg.initDataUnsafe.user
    }
    if (tg.initData) {
      telegramInitData.value = tg.initData
    }
    const scheme = tg.colorScheme === 'dark' ? 'dark' : 'light'
    telegramColorScheme.value = scheme
    colorMode.preference = scheme
    syncInsets(tg)
  }

  async function verifyTelegramRole(force = false): Promise<TelegramVerifyResult | null> {
    if (!import.meta.client) return null
    if (!telegramInitData.value) {
      // Only set error message when actually inside a Telegram context
      if (isTelegram.value) {
        roleVerifyReason.value = 'Missing Telegram initData (open Mini App via Bot Menu Button or Inline Button)'
      }
      return null
    }
    if (isVerifyingRole.value) return null
    if (isRoleVerified.value && !force) {
      return {
        verified: true,
        role: telegramRole.value,
        user: telegramUser.value,
        staff: staffProfile.value,
        reason: roleVerifyReason.value || undefined
      }
    }

    isVerifyingRole.value = true
    try {
      const res = await $api<TelegramVerifyResult>('/api/telegram/verify', {
        method: 'POST',
        body: { initData: telegramInitData.value }
      })
      telegramRole.value = res.role
      staffProfile.value = res.staff ?? null
      isRoleVerified.value = res.verified
      roleVerifyReason.value = res.reason ?? ''
      saveCachedRole(res.user?.id ?? telegramUser.value?.id, res)
      return res
    } catch (err: unknown) {
      telegramRole.value = 'customer'
      staffProfile.value = null
      roleVerifyReason.value = err instanceof Error ? err.message : 'Failed to verify Telegram role'
      return null
    } finally {
      isVerifyingRole.value = false
    }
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

    try {
      tg.enableClosingConfirmation?.()
    } catch {
      // Older Telegram clients (<6.2) do not support enableClosingConfirmation
    }

    syncFromWebApp(tg)

    if (telegramInitData.value && !isRoleVerified.value) {
      verifyTelegramRole()
    }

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
    const launch = extractLaunchPayload()

    if (!telegramInitData.value && launch.initData) {
      telegramInitData.value = launch.initData
    }
    if (!telegramUser.value && launch.user) {
      telegramUser.value = launch.user
    }

    const hasWebAppData = Boolean(tg && (tg.initData || tg.initDataUnsafe?.user))
    // Only treat as "connected to Telegram" when there is real data to work with
    const connected = hasWebAppData || (launch.hasHint && Boolean(launch.initData))

    isTelegram.value = connected

    // If not connected, ensure no stale Telegram state bleeds into the browser UI
    if (!connected) {
      telegramInitData.value = ''
      return false
    }

    // Restore previous role immediately (0ms) from localStorage, then verify in background
    const effectiveUserId = tg?.initDataUnsafe?.user?.id ?? telegramUser.value?.id
    if (connected) {
      restoreCachedRole(effectiveUserId)
    }
    if (telegramInitData.value && !isRoleVerified.value) {
      verifyTelegramRole()
    }

    if (hasWebAppData && tg) {
      attachWebApp(tg)
      return true
    }

    // Bind native SDK controls (ready, expand, fullscreen, insets) as soon as async script loads
    if (connected && !isInitialized.value) {
      let attempts = 0
      const timer = window.setInterval(() => {
        attempts += 1
        const loadedTg = getTelegramInstance()
        if (loadedTg && (loadedTg.initData || loadedTg.initDataUnsafe?.user)) {
          window.clearInterval(timer)
          isTelegram.value = true
          attachWebApp(loadedTg)
        } else if (attempts >= 200) {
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
    isMiniAppUI,
    telegramUser,
    telegramInitData,
    telegramColorScheme,
    telegramTopInset,
    telegramBottomInset,
    telegramDisplayName,
    telegramRole,
    staffProfile: effectiveStaffProfile,
    isStaff,
    isRoleVerified,
    isVerifyingRole,
    roleVerifyReason,
    initTelegramWebApp,
    verifyTelegramRole,
    hapticImpact,
    hapticNotify
  }
}
