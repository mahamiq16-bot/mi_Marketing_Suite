import axios from 'axios'

// The name the token is saved under in the browser
const TOKEN_KEY = 'mi_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// Every request goes to /api and asks for JSON back
const api = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
})

// Before each request: attach the token, if we have one
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api