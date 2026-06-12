import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './index.css'

import Dashboard from './pages/Dashboard.vue'
import Students from './pages/Students.vue'
import Scanner from './pages/Scanner.vue'
import History from './pages/History.vue'
import Reports from './pages/Reports.vue'

const routes = [
  { path: '/', component: Dashboard, name: 'dashboard' },
  { path: '/students', component: Students, name: 'students' },
  { path: '/scanner', component: Scanner, name: 'scanner' },
  { path: '/history', component: History, name: 'history' },
  { path: '/reports', component: Reports, name: 'reports' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

const app = createApp(App)
app.use(router)
app.mount('#root')
