<script setup lang="ts">
const {
  isTelegram,
  telegramUser,
  telegramDisplayName,
  telegramColorScheme,
  isStaff,
  staffProfile,
  isVerifyingRole,
  roleVerifyReason,
  verifyTelegramRole
} = useTelegramWebApp()
const { user, isLoggedIn } = useAuth()

const initials = computed(() => {
  const source = telegramDisplayName.value || user.value?.name || ''
  return source ? source.charAt(0).toUpperCase() : 'T'
})
</script>

<template>
  <div class="container mx-auto max-w-lg px-4 py-6 space-y-5">
    <!-- Telegram Connected Profile -->
    <div
      v-if="isTelegram"
      class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs space-y-5"
    >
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
              Premium
            </span>
          </div>
          <p
            v-if="telegramUser?.username"
            class="text-sm text-gray-500 dark:text-gray-400"
          >
            @{{ telegramUser.username }}
          </p>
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
          </div>
          <p
            v-if="!isStaff && roleVerifyReason"
            class="mt-2 text-xs text-amber-600 dark:text-amber-400"
          >
            {{ roleVerifyReason }}
          </p>
        </div>
      </div>

      <div class="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
        <div class="py-3 flex items-center justify-between gap-3">
          <span class="text-gray-500 dark:text-gray-400">Telegram ID</span>
          <span class="font-mono font-semibold text-gray-900 dark:text-white">
            {{ telegramUser?.id ?? '-' }}
          </span>
        </div>
        <div
          v-if="telegramUser?.language_code"
          class="py-3 flex items-center justify-between gap-3"
        >
          <span class="text-gray-500 dark:text-gray-400">Language</span>
          <span class="font-semibold uppercase text-gray-900 dark:text-white">
            {{ telegramUser.language_code ?? '' }}
          </span>
        </div>
        <div class="py-3 flex items-center justify-between gap-3">
          <span class="text-gray-500 dark:text-gray-400">Theme</span>
          <span class="font-semibold capitalize text-gray-900 dark:text-white">
            {{ telegramColorScheme }}
          </span>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-2">
        <UButton
          to="/"
          color="primary"
          block
          size="md"
          icon="i-heroicons-squares-2x2"
        >
          Browse Menu
        </UButton>
        <UButton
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
    </div>

    <!-- Fallback when opened outside Telegram -->
    <div
      v-else
      class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-xs text-center space-y-4"
    >
      <div class="mx-auto w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-950/40 flex items-center justify-center">
        <UIcon
          name="i-heroicons-user-circle"
          class="w-8 h-8 text-primary-600 dark:text-primary-400"
        />
      </div>
      <div class="space-y-1">
        <h1 class="text-lg font-bold text-gray-900 dark:text-white">
          {{ isLoggedIn ? (user?.name ?? '') : 'Telegram Mini App Profile' }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Open this menu inside Telegram Bot to automatically connect your Telegram account.
        </p>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 justify-center pt-1">
        <UButton
          to="/"
          color="primary"
          variant="solid"
        >
          Back to Menu
        </UButton>
        <UButton
          v-if="isLoggedIn"
          to="/user/profile"
          color="neutral"
          variant="outline"
        >
          Account Profile
        </UButton>
      </div>
    </div>
  </div>
</template>
