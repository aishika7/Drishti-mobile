import axios from 'axios'
import Constants from 'expo-constants'

// In development, use localhost. For physical device testing, change to your machine's IP.
// e.g. "http://192.168.1.x:3000"
const BASE_URL =
  Constants.expoConfig?.extra?.apiUrl ?? 'http://10.178.215.71:3000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach session ID from store if available
apiClient.interceptors.request.use((config) => {
  // Session is injected per-request from store (avoids circular imports)
  return config
})

// Response interceptor — normalize errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { data, status } = error.response
      console.error(`[API Error] ${status}:`, data?.message ?? error.message)
    } else if (error.request) {
      // No response received (network error, server down)
      console.error('[API Error] No response received — server may be offline')
    } else {
      console.error('[API Error]', error.message)
    }
    return Promise.reject(error)
  }
)

export default apiClient
