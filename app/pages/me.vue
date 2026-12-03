<script setup lang="ts">
const {
  isTelegram,
  telegramUser,
  telegramInitData,
  telegramDisplayName,
  telegramColorScheme,
  isStaff,
  staffProfile,
  isVerifyingRole,
  roleVerifyReason,
  verifyTelegramRole,
} = useTelegramWebApp()

const { user, isLoggedIn, isLoading, loginWithTelegram, loginWithTelegramWidget, logout } = useAuth()
const { publicConfig, fetchPublicConfig } = usePublicConfig()
const toast = useToast()

const isTelegramLoggingIn = ref(false)
const telegramLoginError = ref('')
// ref to the DOM element where Telegram widget script will inject the button
const telegramWidgetRef = ref<HTMLDivElement | null>(null)

const initials = computed(() => {
  const src = telegramDisplayName.value || user.value?.name || ''
  return src ? src.charAt(0).toUpperCase() : '?'
})

// Extract bot username from token stored in public config (siteName fallback)
// Bot username must be set via Admin → Settings → Telegram Bot Username field
const botUsername = computed(() => publicConfig.value?.telegramBotUsername ?? '')

// ── Auto-login when inside Telegram Mini App ─────────────────────────────────
const hasAutoTriedLogin = ref(false)
watch(
  [isTelegram, telegramInitData, isLoggedIn],
  async ([tg, initData, loggedIn], [, prevInitData]) => {
    if (initData && prevInitData && initData !== prevInitData && telegramLoginError.value) {
      hasAutoTriedLogin.value = false
    }
    if (tg && initData && !loggedIn && !hasAutoTriedLogin.value && !isTelegramLoggingIn.value) {
      hasAutoTriedLogin.value = true
      await handleTelegramMiniAppLogin()
    }
  },
  { immediate: true },
)

async function handleRefreshRole() {
  await verifyTelegramRole(true)
  if (telegramInitData.value) {
    try {
      await loginWithTelegram(telegramInitData.value)
    } catch {
      // Ignore refresh error if initData expired
    }
  }
}

async function handleTelegramMiniAppLogin() {
  const initData = telegramInitData.value
  if (!initData) return
  isTelegramLoggingIn.value = true
  telegramLoginError.value = ''
  try {
    await loginWithTelegram(initData)
    toast.add({ title: 'Signed in with Telegram ✓', description: `Welcome, ${user.value?.name ?? ''}!`, color: 'success', icon: 'i-simple-icons-telegram' })
  } catch (err: any) {
    telegramLoginError.value = err?.message ?? 'Telegram sign-in failed.'
  } finally {
    isTelegramLoggingIn.value = false
  }
}

// ── Telegram Login Widget (web browser) ──────────────────────────────────────
function mountTelegramWidget() {
  if (!telegramWidgetRef.value) return
  if (!botUsername.value) return
  // Clear previous render
  telegramWidgetRef.value.innerHTML = ''

  // Expose global callback — Telegram widget calls this after user authorises
  ;(window as any).TelegramLoginCallback = async (data: any) => {
    isTelegramLoggingIn.value = true
    telegramLoginError.value = ''
    try {
      await loginWithTelegramWidget(data)
      toast.add({ title: 'Signed in with Telegram ✓', description: `Welcome, ${user.value?.name ?? ''}!`, color: 'success', icon: 'i-simple-icons-telegram' })
    } catch (err: any) {
      telegramLoginError.value = err?.message ?? 'Telegram sign-in failed.'
      toast.add({ title: 'Telegram Sign-in Failed', description: telegramLoginError.value, color: 'error', icon: 'i-heroicons-exclamation-triangle' })
    } finally {
      isTelegramLoggingIn.value = false
    }
  }

  // Inject the official Telegram Login Widget script
  const script = document.createElement('script')
  script.src = 'https://telegram.org/js/telegram-widget.js?22'
  script.setAttribute('data-telegram-login', botUsername.value)
  script.setAttribute('data-size', 'large')
  script.setAttribute('data-radius', '12')
  script.setAttribute('data-onauth', 'TelegramLoginCallback(user)')
  script.setAttribute('data-request-access', 'write')
  script.async = true
  telegramWidgetRef.value.appendChild(script)
}

onMounted(async () => {
  if (!isTelegram.value && !isLoggedIn.value) {
    // fetchPublicConfig caches — force refresh if config not yet loaded
    await fetchPublicConfig()
    await nextTick()
    mountTelegramWidget()
  }
})

// Re-mount when botUsername resolves (async from publicConfig fetch)
watch(botUsername, async (val) => {
  if (val && !isTelegram.value && !isLoggedIn.value) {
    await nextTick()
    mountTelegramWidget()
  }
})

// Re-mount when user logs out (isLoggedIn flips to false)
watch(isLoggedIn, async (loggedIn) => {
  if (!loggedIn && !isTelegram.value) {
    await nextTick()
    mountTelegramWidget()
  }
})

async function handleLogout() {
  await logout()
}
</script>

<template>
  <div class="container mx-auto max-w-lg px-4 py-6 space-y-4">

    <!-- ══════════════════════════════════════════════════════
         CASE 1: Inside Telegram Mini App
         ══════════════════════════════════════════════════════ -->
    <template v-if="isTelegram">
      <!-- Loading spinner while auto-login runs -->
      <div
        v-if="isTelegramLoggingIn"
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 shadow-xs flex flex-col items-center gap-4 text-center"
      >
        <div class="w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center">
          <UIcon name="i-simple-icons-telegram" class="w-7 h-7 text-sky-500 animate-pulse" />
        </div>
        <p class="text-sm font-semibold text-gray-700 dark:text-gray-300">Signing in with Telegram…</p>
      </div>

      <!-- Profile card -->
      <div
        v-else
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs space-y-5"
      >
        <div class="flex items-center gap-4">
          <UAvatar :src="telegramUser?.photo_url || undefined" :alt="telegramDisplayName" :text="initials" size="xl" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">{{ telegramDisplayName }}</h1>
              <span v-if="telegramUser?.is_premium" class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">⭐ Premium</span>
            </div>
            <p v-if="telegramUser?.username" class="text-sm text-gray-500 dark:text-gray-400">@{{ telegramUser.username }}</p>
            <div class="flex items-center gap-2 flex-wrap mt-2">
              <span v-if="isStaff && staffProfile" class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Staff · {{ staffProfile.name }} ({{ staffProfile.role }})
              </span>
              <span v-else class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                <span class="w-1.5 h-1.5 rounded-full bg-sky-500" />Customer
              </span>
              <span v-if="isLoggedIn" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                <UIcon name="i-heroicons-check-badge" class="w-3 h-3" />Signed In{{ user?.role ? ` · ${user.role}` : '' }}
              </span>
            </div>
            <p v-if="!isStaff && roleVerifyReason" class="mt-2 text-xs text-amber-600 dark:text-amber-400">{{ roleVerifyReason }}</p>
          </div>
        </div>

        <div class="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
          <div class="py-3 flex items-center justify-between gap-3">
            <span class="text-gray-500 dark:text-gray-400">Telegram ID</span>
            <span class="font-mono font-semibold text-gray-900 dark:text-white">{{ telegramUser?.id ?? '-' }}</span>
          </div>
          <div v-if="telegramUser?.language_code" class="py-3 flex items-center justify-between gap-3">
            <span class="text-gray-500 dark:text-gray-400">Language</span>
            <span class="font-semibold uppercase text-gray-900 dark:text-white">{{ telegramUser.language_code }}</span>
          </div>
          <div class="py-3 flex items-center justify-between gap-3">
            <span class="text-gray-500 dark:text-gray-400">Theme</span>
            <span class="font-semibold capitalize text-gray-900 dark:text-white">{{ telegramColorScheme }}</span>
          </div>
          <div v-if="isLoggedIn && user" class="py-3 flex items-center justify-between gap-3">
            <span class="text-gray-500 dark:text-gray-400">Account</span>
            <span class="text-xs font-mono text-gray-600 dark:text-gray-300 truncate max-w-[180px]">{{ user.email }}</span>
          </div>
        </div>

        <div
          v-if="telegramLoginError"
          class="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
        >
          <UIcon name="i-heroicons-exclamation-circle" class="w-4 h-4 shrink-0 mt-0.5" />
          {{ telegramLoginError }}
        </div>

        <div class="flex flex-col sm:flex-row gap-2">
          <UButton to="/" color="primary" block size="md" icon="i-heroicons-squares-2x2">Browse Menu</UButton>
          <UButton
            v-if="isLoggedIn && (user?.role === 'admin' || user?.role === 'super_admin')"
            to="/admin"
            color="primary"
            variant="soft"
            block
            size="md"
            icon="i-heroicons-shield-check"
          >
            Admin Dashboard
          </UButton>
          <UButton v-if="!isLoggedIn" color="neutral" variant="soft" block size="md" :loading="isTelegramLoggingIn" icon="i-simple-icons-telegram" @click="handleTelegramMiniAppLogin">
            Sign In with Telegram
          </UButton>
          <UButton v-else color="neutral" variant="outline" block size="md" :loading="isVerifyingRole || isLoading" icon="i-heroicons-arrow-path" @click="handleRefreshRole">
            Refresh Role
          </UButton>
        </div>

        <div v-if="isLoggedIn" class="pt-1 border-t border-gray-100 dark:border-gray-800">
          <UButton color="neutral" variant="ghost" size="sm" block icon="i-heroicons-arrow-right-on-rectangle" class="text-gray-500 dark:text-gray-400" @click="handleLogout">
            Sign Out
          </UButton>
        </div>
      </div>
    </template>

    <!-- ══════════════════════════════════════════════════════
         CASE 2: Web Browser
         ══════════════════════════════════════════════════════ -->
    <template v-else>

      <!-- Already logged in -->
      <div
        v-if="isLoggedIn && user"
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs space-y-5"
      >
        <div class="flex items-center gap-4">
          <UAvatar :src="user.avatarUrl ?? undefined" :alt="user.name ?? ''" :text="initials" size="xl" />
          <div class="min-w-0 flex-1 space-y-1">
            <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">{{ user.name ?? '' }}</h1>
            <p class="text-sm text-gray-500 dark:text-gray-400 truncate">{{ user.email }}</p>
            <div class="flex flex-wrap items-center gap-1.5">
              <span v-if="isStaff && staffProfile" class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Staff · {{ staffProfile.name }} ({{ staffProfile.role }})
              </span>
              <span v-else class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                <UIcon name="i-heroicons-check-badge" class="w-3 h-3" />Signed In · {{ user.role }}
              </span>
            </div>
          </div>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <UButton to="/" color="primary" block size="md" icon="i-heroicons-squares-2x2">Browse Menu</UButton>
          <UButton to="/user/profile" color="neutral" variant="outline" block size="md" icon="i-heroicons-pencil-square">Edit Profile</UButton>
        </div>
        <div class="pt-1 border-t border-gray-100 dark:border-gray-800">
          <UButton color="neutral" variant="ghost" size="sm" block icon="i-heroicons-arrow-right-on-rectangle" class="text-gray-500 dark:text-gray-400" @click="handleLogout">
            Sign Out
          </UButton>
        </div>
      </div>

      <!-- Not logged in → Telegram Login Widget -->
      <div
        v-else
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs overflow-hidden"
      >
        <!-- Header -->
        <div class="px-6 pt-7 pb-5 text-center space-y-3">
          <div class="mx-auto w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center">
            <UIcon name="i-simple-icons-telegram" class="w-8 h-8 text-sky-500" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-gray-900 dark:text-white">Sign in with Telegram</h1>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Click the button below and authorise with your Telegram account.</p>
          </div>
        </div>

        <!-- Telegram Login Widget mount point -->
        <ClientOnly>
          <div class="flex flex-col items-center gap-3 px-6 pb-2">

            <!-- Loading spinner while signing in -->
            <div v-if="isTelegramLoggingIn" class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <UIcon name="i-heroicons-arrow-path" class="w-4 h-4 animate-spin" />
              Signing in…
            </div>

            <!-- Bot not configured notice — shown above the (always-rendered) widget div -->
            <div
              v-if="!botUsername"
              class="w-full rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-4 py-3 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2"
            >
              <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 shrink-0 mt-0.5" />
              <span>Telegram Bot username is not configured. Please set it in <strong>Admin → Settings → Telegram</strong>.</span>
            </div>

            <!-- Widget script injects the button inside here — always rendered so ref is accessible -->
            <div ref="telegramWidgetRef" class="flex justify-center min-h-[52px]" />

            <!-- Error banner -->
            <div
              v-if="telegramLoginError"
              class="w-full rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
            >
              <UIcon name="i-heroicons-exclamation-circle" class="w-4 h-4 shrink-0 mt-0.5" />
              {{ telegramLoginError }}
            </div>
          </div>
        </ClientOnly>

        <div class="relative flex items-center justify-center py-3 px-6">
          <div class="w-full border-t border-gray-200 dark:border-gray-700" />
          <span class="absolute bg-white dark:bg-gray-900 px-3 text-[11px] text-gray-400 uppercase font-mono">or</span>
        </div>

        <div class="grid grid-cols-2 gap-2 px-6 pb-6">
          <UButton to="/" color="neutral" variant="outline" size="md" block icon="i-heroicons-squares-2x2">Browse Menu</UButton>
          <UButton to="/auth/login" color="neutral" variant="outline" size="md" block icon="i-heroicons-lock-closed">Admin Login</UButton>
        </div>
      </div>
    </template>
  </div>
</template>
