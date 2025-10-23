<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4 py-12">
    <div class="max-w-md w-full space-y-8">
      <div class="text-center">
        <div class="mx-auto w-16 h-16 bg-gradient-to-br from-green-600 to-blue-600 rounded-2xl flex items-center justify-center mb-4">
          <span class="text-white text-3xl">📝</span>
        </div>
        <h2 class="text-3xl font-bold text-gray-900">
          Buat Akun Baru
        </h2>
        <p class="mt-2 text-gray-600">
          Sudah punya akun?
          <NuxtLink to="/login" class="text-blue-600 hover:text-blue-700 font-medium">
            Masuk di sini
          </NuxtLink>
        </p>
      </div>

      <div class="mood-card">
        <form @submit.prevent="handleRegister" class="space-y-6">
          <div v-if="authError" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {{ authError }}
          </div>

          <div v-if="successMessage" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {{ successMessage }}
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="nama@email.com"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              autocomplete="new-password"
              placeholder="Minimal 6 karakter"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            <p class="mt-1 text-sm text-gray-500">
              Minimal 6 karakter
            </p>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
              Konfirmasi Password
            </label>
            <input
              id="confirmPassword"
              v-model="confirmPassword"
              type="password"
              required
              autocomplete="new-password"
              placeholder="Ketik ulang password"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full btn-primary"
          >
            <span v-if="isLoading" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses...
            </span>
            <span v-else>✨ Daftar Sekarang</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useRouter } from 'vue-router'

useHead({
  title: 'Register - Enhanced Mood Diary',
  meta: [
    { name: 'description', content: 'Daftar akun baru di Enhanced Mood Diary' }
  ]
})

const router = useRouter()
const { register } = useAuth()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const authError = ref(null)
const successMessage = ref(null)

const handleRegister = async () => {
  authError.value = null
  successMessage.value = null

  if (!email.value || !password.value || !confirmPassword.value) {
    authError.value = 'Semua field harus diisi'
    return
  }

  if (password.value.length < 6) {
    authError.value = 'Password minimal 6 karakter'
    return
  }

  if (password.value !== confirmPassword.value) {
    authError.value = 'Password dan konfirmasi password tidak cocok'
    return
  }

  isLoading.value = true

  const result = await register(email.value, password.value)

  if (result.success) {
    successMessage.value = 'Akun berhasil dibuat! Mengalihkan...'
    setTimeout(() => {
      router.push('/')
    }, 1500)
  } else {
    authError.value = result.error
  }

  isLoading.value = false
}
</script>
