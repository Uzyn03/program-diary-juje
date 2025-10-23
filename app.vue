<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
    <nav class="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <NuxtLink to="/" class="flex items-center space-x-3">
            <div class="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-sm">📝</span>
            </div>
            <h1 class="text-xl font-bold text-gray-900">Enhanced Mood Diary</h1>
          </NuxtLink>

          <div class="flex items-center space-x-4">
            <NuxtLink
              to="/"
              class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Beranda
            </NuxtLink>
            <NuxtLink
              to="/dataset"
              class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Dataset
            </NuxtLink>
            <NuxtLink
              to="/about"
              class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Tentang
            </NuxtLink>
            <NuxtLink
              to="/riwayat"
              class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Riwayat
            </NuxtLink>

            <div v-if="!authLoading" class="flex items-center space-x-2 border-l border-gray-300 pl-4">
              <template v-if="isAuthenticated">
                <div class="flex items-center space-x-3">
                  <div class="flex items-center space-x-2">
                    <div class="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                      <span class="text-white text-xs font-bold">{{ userInitial }}</span>
                    </div>
                    <span class="text-sm font-medium text-gray-700 hidden sm:inline">{{ currentUser?.displayName }}</span>
                  </div>
                  <button
                    @click="handleLogout"
                    :disabled="isLoggingOut"
                    class="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-sm font-medium rounded-lg transition-all duration-300 flex items-center space-x-1"
                  >
                    <svg v-if="isLoggingOut" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{{ isLoggingOut ? 'Logout...' : '🚪 Logout' }}</span>
                  </button>
                </div>
              </template>
              <template v-else>
                <NuxtLink
                  to="/login"
                  class="px-4 py-2 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                >
                  🔐 Login
                </NuxtLink>
                <NuxtLink
                  to="/register"
                  class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all duration-300"
                >
                  ✨ Daftar
                </NuxtLink>
              </template>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <main>
      <NuxtPage />
    </main>

    <footer class="bg-white border-t border-gray-200 mt-16">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="text-center text-gray-600">
          <p>&copy; 2025 Enhanced Mood Diary. Analisis mood menggunakan Enhanced Naive Bayes Algorithm.</p>
          <p class="text-sm mt-2">Dengan dataset yang diperluas, validasi input, dan visualisasi perhitungan detail.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useRouter } from 'vue-router'

const router = useRouter()
const { user, loading, isAuthenticated, initAuth, logout } = useAuth()

const authLoading = computed(() => loading.value)
const currentUser = computed(() => user.value)
const isLoggingOut = ref(false)

const userInitial = computed(() => {
  if (!currentUser.value?.displayName) return 'U'
  return currentUser.value.displayName.charAt(0).toUpperCase()
})

const handleLogout = async () => {
  isLoggingOut.value = true
  const result = await logout()

  if (result.success) {
    router.push('/login')
  }

  isLoggingOut.value = false
}

onMounted(() => {
  initAuth()
})
</script>
