import axios from 'axios'
const baseURL = import.meta.env.VITE_API_URL || (typeof window!=='undefined' ? window.location.origin : 'http://localhost:3001')
export const api = axios.create({ baseURL })
api.interceptors.request.use(c => { const t=localStorage.getItem('token'); if(t) c.headers.Authorization=`Bearer ${t}`; return c })
api.interceptors.response.use(r=>r, e=>{ if(e?.response?.status===401){ localStorage.removeItem('token'); localStorage.removeItem('app_user'); location.reload() } return Promise.reject(e) })
