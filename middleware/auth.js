import { useAuth } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading.value) {
    return
  }

  if (!isAuthenticated.value) {
    return navigateTo('/login')
  }
})
