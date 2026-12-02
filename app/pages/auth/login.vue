<script setup lang="ts">
import pkg from '../../../package.json';

definePageMeta({
  layout: false,
});

const { login, isLoading } = useAuth();
const toast = useToast();
const { publicConfig, fetchPublicConfig } = usePublicConfig();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const appName = computed(() =>
  publicConfig.value?.siteName || (pkg as any).appName || 'Restaurant Menu'
);

onMounted(async () => {
  await fetchPublicConfig();
});

async function handleLogin() {
  toast.clear();
  errorMessage.value = '';
  successMessage.value = '';

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter both your admin email and password.';
    toast.add({ title: 'Validation Error', description: errorMessage.value, color: 'warning', icon: 'i-heroicons-exclamation-triangle' });
    return;
  }

  try {
    const res = await login(email.value, password.value);
    const targetRoute = (res.user.role === 'super_admin' || res.user.role === 'admin') ? '/admin' : '/user';
    const msg = `Welcome back, ${res.user.name || 'User'}! Redirecting...`;
    successMessage.value = msg;
    toast.add({ title: 'Authentication Successful', description: msg, color: 'success', icon: 'i-heroicons-check-circle' });
    setTimeout(() => { navigateTo(targetRoute); }, 500);
  } catch (err: any) {
    errorMessage.value = err.message || 'Invalid credentials or connection error.';
    toast.add({ title: 'Authentication Failed', description: errorMessage.value, color: 'error', icon: 'i-heroicons-exclamation-triangle' });
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-950 text-gray-100 p-4 relative overflow-hidden font-sans">
    <!-- Ambient Background Glows -->
    <div class="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl pointer-events-none" />
    <div class="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

    <div class="w-full max-w-md space-y-6 relative z-10">
      <!-- Header -->
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-extrabold tracking-tight text-white">{{ appName }}</h1>
        <p class="text-xs text-gray-400">Restricted Access. Please authenticate with admin credentials.</p>
      </div>

      <!-- Login Card -->
      <div class="bg-gray-900/90 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-5">
        <form @submit.prevent="handleLogin" class="space-y-4">
          <UFormField label="Admin Email" size="sm">
            <UInput v-model="email" type="email" placeholder="admin@example.com" icon="i-heroicons-envelope" autocomplete="username" class="w-full" />
          </UFormField>

          <UFormField label="Password" size="sm">
            <div class="relative w-full">
              <UInput v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="••••••••••••" icon="i-heroicons-lock-closed" autocomplete="current-password" class="w-full" />
              <button type="button" @click="showPassword = !showPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors">
                <UIcon :name="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'" class="w-4 h-4" />
              </button>
            </div>
          </UFormField>

          <p v-if="errorMessage" class="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {{ errorMessage }}
          </p>
          <p v-if="successMessage" class="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            {{ successMessage }}
          </p>

          <UButton type="submit" color="primary" size="lg" block :loading="isLoading" icon="i-heroicons-arrow-right-on-rectangle" class="w-full font-semibold shadow-lg shadow-primary-600/20">
            Authenticate & Access Panel
          </UButton>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center text-xs text-gray-500 space-y-1">
        <p>© {{ new Date().getFullYear() }} Admin Control Panel.</p>
        <NuxtLink to="/" class="hover:underline text-gray-400">← Back to Main Application</NuxtLink>
      </div>
    </div>
  </div>
</template>
