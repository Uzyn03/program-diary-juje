import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth'

const user = ref(null)
const loading = ref(true)
const error = ref(null)

export const useAuth = () => {
  const { $auth } = useNuxtApp()

  const initAuth = () => {
    onAuthStateChanged($auth, (firebaseUser) => {
      if (firebaseUser) {
        user.value = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0]
        }
      } else {
        user.value = null
      }
      loading.value = false
    })
  }

  const register = async (email, password) => {
    error.value = null
    loading.value = true

    try {
      const userCredential = await createUserWithEmailAndPassword($auth, email, password)
      user.value = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.email?.split('@')[0]
      }
      return { success: true, user: user.value }
    } catch (err) {
      error.value = getErrorMessage(err.code)
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  const login = async (email, password) => {
    error.value = null
    loading.value = true

    try {
      const userCredential = await signInWithEmailAndPassword($auth, email, password)
      user.value = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || userCredential.user.email?.split('@')[0]
      }
      return { success: true, user: user.value }
    } catch (err) {
      error.value = getErrorMessage(err.code)
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    error.value = null
    loading.value = true

    try {
      await firebaseSignOut($auth)
      user.value = null
      return { success: true }
    } catch (err) {
      error.value = 'Gagal logout. Silakan coba lagi.'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  const isAuthenticated = computed(() => !!user.value)

  const getErrorMessage = (errorCode) => {
    const errorMessages = {
      'auth/email-already-in-use': 'Email sudah terdaftar. Silakan gunakan email lain atau login.',
      'auth/invalid-email': 'Format email tidak valid.',
      'auth/operation-not-allowed': 'Operasi tidak diizinkan.',
      'auth/weak-password': 'Password terlalu lemah. Gunakan minimal 6 karakter.',
      'auth/user-disabled': 'Akun ini telah dinonaktifkan.',
      'auth/user-not-found': 'Email tidak terdaftar.',
      'auth/wrong-password': 'Password salah.',
      'auth/invalid-credential': 'Email atau password salah.',
      'auth/too-many-requests': 'Terlalu banyak percobaan. Silakan coba lagi nanti.',
      'auth/network-request-failed': 'Koneksi internet bermasalah.'
    }

    return errorMessages[errorCode] || 'Terjadi kesalahan. Silakan coba lagi.'
  }

  return {
    user,
    loading,
    error,
    isAuthenticated,
    initAuth,
    register,
    login,
    logout
  }
}
