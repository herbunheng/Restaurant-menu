<script setup lang="ts">
const { user, isLoggedIn } = useAuth();
const { shifts, activeShift, setShift } = useShift();
</script>

<template>
  <div class="min-h-screen flex flex-col bg-background text-foreground">

    <!-- ══════ HEADER ══════ -->
    <header class="sticky top-0 z-40 w-full bg-background/80 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div class="container mx-auto flex h-14 items-center justify-between gap-3 px-4">

        <!-- Logo -->
        <NuxtLink to="/" class="font-black text-base text-primary-600 dark:text-primary-400 flex items-center gap-2 shrink-0">
          <UIcon name="i-heroicons-fire" class="w-5 h-5" />
          <span>Green Leaf</span>
        </NuxtLink>

        <!-- ── Shift Switcher (pill toggle) ── -->
        <div class="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <button
            v-for="shift in shifts"
            :key="shift.id"
            type="button"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer"
            :class="[
              activeShift === shift.id
                ? 'bg-white dark:bg-gray-900 shadow-sm text-gray-900 dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300',
            ]"
            @click="setShift(shift.id)">
            <UIcon :name="shift.icon" class="w-3.5 h-3.5" :class="activeShift === shift.id ? shift.color : ''" />
            <span>{{ shift.label }}</span>
          </button>
        </div>

        <!-- Right actions -->
        <div class="flex items-center gap-2 shrink-0">
          <UColorModeButton />
          <NuxtLink
            v-if="isLoggedIn"
            to="/user/profile"
            class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-xs font-semibold">
            <UAvatar :src="user?.avatarUrl || undefined" :alt="user?.name ?? ''" size="2xs" />
            <span class="hidden sm:inline">{{ user?.name ?? '' }}</span>
          </NuxtLink>
          <UButton v-else to="/auth/login" color="neutral" variant="outline" size="sm">Sign In</UButton>
        </div>

      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 dark:border-gray-800 py-5 bg-gray-50/50 dark:bg-gray-900/50">
      <div class="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        © {{ new Date().getFullYear() }} Green Leaf Restaurant. Open daily 7:00 AM – 11:00 PM
      </div>
    </footer>
  </div>
</template>
