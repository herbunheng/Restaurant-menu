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

const { user, isLoggedIn, isLoading, loginWithTelegram, logout } = useAuth()
const toast = useToast()

// ── Telegram Login state (for web browser, not inside Mini App) ──────────────
const isTelegramLoggingIn = ref(false)
const telegramLoginError = ref('')

const initials = computed(() => {
  const src = telegramDisplayName.value || user.value?.name || ''
  return src ? src.charAt(0).toUpperCase() : '?'
})

// When inside Telegram Mini App and user not yet authed → auto-login once
const hasAutoTriedLogin = ref(false)
watch(
  [isTelegram, telegramInitData, isLoggedIn],
  async ([tg, initData, loggedIn]) => {
    if (tg && initData && !loggedIn && !hasAutoTriedLogin.value && !isTelegramLoggingIn.value) {
      hasAutoTriedLogin.value = true
      await handleTelegramLogin()
    }
  },
  { immediate: true },
)

async function handleTelegramLogin() {
  const initData = telegramInitData.value
  if (!initData) {
    telegramLoginError.value = 'Open this page inside the Telegram Bot to sign in.'
    return
  }
  isTelegramLoggingIn.value = true
  telegramLoginError.value = ''
  try {
    await loginWithTelegram(initData)
    toast.add({
      title: 'Signed in with Telegram ✓',
      description: `Welcome, ${user.value?.name ?? ''}!`,
      color: 'success',
      icon: 'i-simple-icons-telegram',
    })
  } catch (err: any) {
    telegramLoginError.value = err?.message ?? 'Telegram sign-in failed.'
    toast.add({
      title: 'Telegram Sign-in Failed',
      description: telegramLoginError.value,
      color: 'error',
      icon: 'i-heroicons-exclamation-triangle',
    })
  } finally {
    isTelegramLoggingIn.value = false
  }
}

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

      <!-- Loading: auto-login in progress -->
      <div
        v-if="isTelegramLoggingIn"
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 shadow-xs flex flex-col items-center gap-4 text-center"
      >
        <div class="w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center">
          <UIcon name="i-simple-icons-telegram" class="w-7 h-7 text-sky-500 animate-pulse" />
        </div>
        <p class="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Signing in with Telegram…
        </p>
      </div>

      <!-- Telegram profile card (after sign-in) -->
      <div
        v-else
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs space-y-5"
      >
        <!-- Avatar + name row -->
        <div class="flex items-center gap-4">
          <UAvatar
            :src="telegramUser?.photo_url || undefined"
            :alt="telegramDisplayName"
            :text="initials"
            size="xl"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">
                {{ telegramDisplayName }}
              </h1>
              <span
                v-if="telegramUser?.is_premium"
                class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
              >
                ⭐ Premium
              </span>
            </div>
            <p v-if="telegramUser?.username" class="text-sm text-gray-500 dark:text-gray-400">
              @{{ telegramUser.username }}
            </p>

            <!-- Role badge -->
            <div class="flex items-center gap-2 flex-wrap mt-2">
              <span
                v-if="isStaff && staffProfile"
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Staff · {{ staffProfile.name }} ({{ staffProfile.role }})
              </span>
              <span
                v-else
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-sky-500" />
                Customer
              </span>

              <!-- Auth badge -->
              <span
                v-if="isLoggedIn"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300"
              >
                <UIcon name="i-heroicons-check-badge" class="w-3 h-3" />
                Signed In
              </span>
            </div>

            <p v-if="!isStaff && roleVerifyReason" class="mt-2 text-xs text-amber-600 dark:text-amber-400">
              {{ roleVerifyReason }}
            </p>
          </div>
        </div>

        <!-- Info rows -->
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

        <!-- Error banner if login failed -->
        <div
          v-if="telegramLoginError"
          class="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
        >
          <UIcon name="i-heroicons-exclamation-circle" class="w-4 h-4 shrink-0 mt-0.5" />
          {{ telegramLoginError }}
        </div>

        <!-- Action buttons -->
        <div class="flex flex-col sm:flex-row gap-2">
          <UButton to="/" color="primary" block size="md" icon="i-heroicons-squares-2x2">
            Browse Menu
          </UButton>
          <UButton
            v-if="!isLoggedIn"
            color="neutral"
            variant="soft"
            block
            size="md"
            :loading="isTelegramLoggingIn"
            icon="i-simple-icons-telegram"
            @click="handleTelegramLogin"
          >
            Sign In with Telegram
          </UButton>
          <UButton
            v-else
            color="neutral"
            variant="outline"
            block
            size="md"
            :loading="isVerifyingRole"
            icon="i-heroicons-arrow-path"
            @click="verifyTelegramRole(true)"
          >
            Refresh Role
          </UButton>
        </div>

        <!-- Sign out if logged in -->
        <div v-if="isLoggedIn" class="pt-1 border-t border-gray-100 dark:border-gray-800">
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
            block
            icon="i-heroicons-arrow-right-on-rectangle"
            class="text-gray-500 dark:text-gray-400"
            @click="handleLogout"
          >
            Sign Out
          </UButton>
        </div>
      </div>
    </template>

    <!-- ══════════════════════════════════════════════════════
         CASE 2: Browser (not inside Telegram Mini App)
         ══════════════════════════════════════════════════════ -->
    <template v-else>

      <!-- Already logged in via Telegram account -->
      <div
        v-if="isLoggedIn && user"
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs space-y-5"
      >
        <div class="flex items-center gap-4">
          <UAvatar
            :src="user.avatarUrl ?? undefined"
            :alt="user.name ?? ''"
            :text="initials"
            size="xl"
          />
          <div class="min-w-0 flex-1 space-y-1">
            <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">
              {{ user.name ?? '' }}
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400 truncate">{{ user.email }}</p>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
              <UIcon name="i-heroicons-check-badge" class="w-3 h-3" />
              Signed In · {{ user.role }}
            </span>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-2">
          <UButton to="/" color="primary" block size="md" icon="i-heroicons-squares-2x2">
            Browse Menu
          </UButton>
          <UButton to="/user/profile" color="neutral" variant="outline" block size="md" icon="i-heroicons-pencil-square">
            Edit Profile
          </UButton>
        </div>

        <div class="pt-1 border-t border-gray-100 dark:border-gray-800">
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
            block
            icon="i-heroicons-arrow-right-on-rectangle"
            class="text-gray-500 dark:text-gray-400"
            @click="handleLogout"
          >
            Sign Out
          </UButton>
        </div>
      </div>

      <!-- Not logged in → show Telegram Login + other options -->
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
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Open this page inside our Telegram Bot to sign in instantly — no password needed.
            </p>
          </div>
        </div>

        <!-- Steps -->
        <div class="mx-6 mb-5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 divide-y divide-gray-200 dark:divide-gray-700/60 text-sm">
          <div class="flex items-start gap-3 px-4 py-3.5">
            <span class="mt-0.5 w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
            <div>
              <p class="font-semibold text-gray-800 dark:text-gray-200">Open our Telegram Bot</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Search our restaurant bot or tap the bot link.</p>
            </div>
          </div>
          <div class="flex items-start gap-3 px-4 py-3.5">
            <span class="mt-0.5 w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
            <div>
              <p class="font-semibold text-gray-800 dark:text-gray-200">Tap the Menu button</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">The restaurant app opens inside Telegram.</p>
            </div>
          </div>
          <div class="flex items-start gap-3 px-4 py-3.5">
            <span class="mt-0.5 w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0">3</span>
            <div>
              <p class="font-semibold text-gray-800 dark:text-gray-200">Go to Me tab — signed in!</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Your Telegram account is linked automatically.</p>
            </div>
          </div>
        </div>

        <!-- Error -->
        <div
          v-if="telegramLoginError"
          class="mx-6 mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
        >
          <UIcon name="i-heroicons-exclamation-circle" class="w-4 h-4 shrink-0 mt-0.5" />
          {{ telegramLoginError }}
        </div>

        <!-- CTA buttons -->
        <div class="px-6 pb-6 space-y-2">
          <UButton
            color="primary"
            size="md"
            block
            :loading="isTelegramLoggingIn || isLoading"
            icon="i-simple-icons-telegram"
            @click="handleTelegramLogin"
          >
            Sign In with Telegram
          </UButton>

          <div class="relative flex items-center justify-center py-1">
            <div class="w-full border-t border-gray-200 dark:border-gray-700" />
            <span class="absolute bg-white dark:bg-gray-900 px-3 text-[11px] text-gray-400 uppercase font-mono">or</span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <UButton to="/" color="neutral" variant="outline" size="md" block icon="i-heroicons-squares-2x2">
              Browse Menu
            </UButton>
            <UButton to="/auth/login" color="neutral" variant="outline" size="md" block icon="i-heroicons-lock-closed">
              Admin Login
            </UButton>
          </div>
        </div>
      </div>

    </template>
  </div>
</template>
