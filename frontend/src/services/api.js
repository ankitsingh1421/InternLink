import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor – attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor – auto refresh
api.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refreshToken')
      if (refresh) {
        try {
          const res = await axios.post(`${BASE_URL}/auth/refresh?token=${refresh}`)
          const { accessToken } = res.data.data
          localStorage.setItem('accessToken', accessToken)
          original.headers.Authorization = `Bearer ${accessToken}`
          return api(original)
        } catch {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: data => api.post('/auth/register', data),
  login:    data => api.post('/auth/login', data),
  refresh:  token => api.post(`/auth/refresh?token=${token}`),
  me:       ()   => api.get('/auth/me'),
}

// ── Internships ───────────────────────────────────────────────────────────────
export const internshipAPI = {
  search:  params => api.get('/internships', { params }),
  latest:  ()     => api.get('/internships/latest'),
  getById: id     => api.get(`/internships/${id}`),
  create:  data   => api.post('/internships', data),
  update:  (id, data) => api.put(`/internships/${id}`, data),
  delete:  id     => api.delete(`/internships/${id}`),
  my:      params => api.get('/internships/my', { params }),
}

// ── Applications ──────────────────────────────────────────────────────────────
export const applicationAPI = {
  apply:          data           => api.post('/applications', data),
  myApplications: params         => api.get('/applications/my', { params }),
  companyApps:    params         => api.get('/applications/company', { params }),
  internshipApps: (id, params)   => api.get(`/applications/internship/${id}`, { params }),
  updateStatus:   (id, status, note) => api.patch(`/applications/${id}/status`, null, { params: { status, note } }),
  withdraw:       id             => api.patch(`/applications/${id}/withdraw`),
  getById:        id             => api.get(`/applications/${id}`),
}

// ── Student Profile ───────────────────────────────────────────────────────────
export const studentAPI = {
  getProfile:    ()   => api.get('/student/profile'),
  updateProfile: data => api.put('/student/profile', data),
  uploadResume:  file => {
    const form = new FormData()
    form.append('file', file)
    form.append('type', 'resume')
    return api.post('/files/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}

// ── Company Profile ───────────────────────────────────────────────────────────
export const companyAPI = {
  getProfile:    ()   => api.get('/company/profile'),
  updateProfile: data => api.put('/company/profile', data),
  uploadLogo:    file => {
    const form = new FormData()
    form.append('file', file)
    form.append('type', 'logo')
    return api.post('/files/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getStats: () => api.get('/company/stats'),
}

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationAPI = {
  list:        params => api.get('/notifications', { params }),
  markAllRead: ()     => api.patch('/notifications/read-all'),
  unreadCount: ()     => api.get('/notifications/unread-count'),
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  stats:          ()              => api.get('/admin/stats'),
  users:          params          => api.get('/admin/users', { params }),
  toggleUser:     id              => api.patch(`/admin/users/${id}/toggle`),
  verifyCompany:  (id, status)    => api.patch(`/admin/companies/${id}/verify`, null, { params: { status } }),
  deleteInternship: id            => api.delete(`/admin/internships/${id}`),
}

export default api
