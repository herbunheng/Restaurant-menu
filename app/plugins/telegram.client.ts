export default defineNuxtPlugin(() => {
  const { initTelegramWebApp } = useTelegramWebApp()
  initTelegramWebApp()
})
