<script setup lang="ts">
useHead({
  meta: [
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
    }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'Project Starter - Fullstack Template'
const description = 'Modern Nuxt 4 + Hono Cloudflare Worker full-stack application template.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description
})

// const { autoInitPushNotifications } = useWebPush()
const { isTelegram, isRoleVerified, initTelegramWebApp, verifyTelegramRole } = useTelegramWebApp()
const { isLoggedIn, fetchMe } = useAuth()

onMounted(() => {
  if (import.meta.client) {
    const connected = initTelegramWebApp()
    if (connected && !isRoleVerified.value) {
      verifyTelegramRole()
    } else if (!connected && !isLoggedIn.value) {
      fetchMe().catch(() => {})
    }
  }
})
</script>

<template>
  <UApp :toaster="{ position: 'top-right', max: 3 }">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
