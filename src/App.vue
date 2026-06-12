<template>
  <div class="min-h-screen bg-gray-50 font-inter">
    <!-- Sidebar -->
    <aside
      class="fixed left-0 top-0 h-full z-40 transition-all duration-300"
      :class="sidebarOpen ? 'w-64' : 'w-16'"
    >
      <div class="h-full bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 shadow-2xl flex flex-col">
        <!-- Logo -->
        <div class="flex items-center gap-3 px-4 py-5 border-b border-blue-700">
          <div class="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow flex-shrink-0">
            <svg class="w-5 h-5 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 6H4V4h16v2zm0 2H4v2h16V8zm-9 4H4v2h7v-2zm0 4H4v2h7v-2zm2 0h7v-2h-7v2zm0-4h7V8h-7v4z"/>
              <path d="M2 2h20v20H2z" fill="none"/>
              <path d="M4 2C2.9 2 2 2.9 2 4v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H4zm0 2h16v16H4V4z"/>
            </svg>
          </div>
          <div v-if="sidebarOpen" class="overflow-hidden">
            <h1 class="text-white font-bold text-sm leading-tight">Student Lab</h1>
            <p class="text-blue-300 text-xs">Management System</p>
          </div>
        </div>

        <!-- Nav Items -->
        <nav class="flex-1 py-4 space-y-1 px-2">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group"
            :class="[
              $route.path === item.path
                ? 'bg-white text-blue-700 shadow-lg'
                : 'text-blue-200 hover:bg-blue-700/50 hover:text-white'
            ]"
          >
            <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
            <span v-if="sidebarOpen" class="text-sm font-medium whitespace-nowrap overflow-hidden">{{ item.label }}</span>
          </router-link>
        </nav>

        <!-- Semester Info -->
        <div v-if="sidebarOpen" class="p-4 border-t border-blue-700">
          <div class="bg-blue-700/50 rounded-xl p-3">
            <p class="text-blue-300 text-xs font-medium uppercase tracking-wider mb-1">Current Semester</p>
            <p class="text-white text-xs font-semibold leading-tight">{{ store.currentSemester }}</p>
            <p class="text-blue-300 text-xs mt-1">{{ currentYear }}</p>
          </div>
        </div>

        <!-- Toggle Button -->
        <button
          @click="sidebarOpen = !sidebarOpen"
          class="flex items-center justify-center p-4 text-blue-300 hover:text-white border-t border-blue-700 transition-colors"
        >
          <svg class="w-5 h-5 transition-transform duration-300" :class="sidebarOpen ? '' : 'rotate-180'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="transition-all duration-300" :class="sidebarOpen ? 'ml-64' : 'ml-16'">
      <!-- Top Bar -->
      <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div>
          <h2 class="text-lg font-semibold text-gray-800">{{ currentPageTitle }}</h2>
          <p class="text-xs text-gray-500">{{ currentDateTime }}</p>
        </div>
        <div class="flex items-center gap-4">
          <!-- Active Students Badge -->
          <div class="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-1.5">
            <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span class="text-green-700 text-sm font-medium">{{ store.activeStudents.length }} Online</span>
          </div>
          <!-- Alerts -->
          <div v-if="store.studentsWithLowHours.length > 0" class="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5">
            <svg class="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
            </svg>
            <span class="text-amber-700 text-sm font-medium">{{ store.studentsWithLowHours.length }} Low Hours</span>
          </div>
          <div class="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center">
            <span class="text-white text-sm font-bold">A</span>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <div class="p-6">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { store } from './store'
import dayjs from 'dayjs'

// Icons as render functions
import DashboardIcon from './components/icons/DashboardIcon.vue'
import StudentsIcon from './components/icons/StudentsIcon.vue'
import ScannerIcon from './components/icons/ScannerIcon.vue'
import HistoryIcon from './components/icons/HistoryIcon.vue'
import ReportsIcon from './components/icons/ReportsIcon.vue'

const route = useRoute()
const sidebarOpen = ref(true)
const currentDateTime = ref(dayjs().format('dddd, MMMM D, YYYY h:mm A'))
const currentYear = computed(() => dayjs().format('YYYY'))

const navItems = [
  { path: '/', label: 'Dashboard', icon: DashboardIcon },
  { path: '/students', label: 'Students', icon: StudentsIcon },
  { path: '/scanner', label: 'Barcode Scanner', icon: ScannerIcon },
  { path: '/history', label: 'Usage History', icon: HistoryIcon },
  { path: '/reports', label: 'Reports', icon: ReportsIcon },
]

const currentPageTitle = computed(() => {
  const item = navItems.find(i => i.path === route.path)
  return item?.label || 'Dashboard'
})

let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(() => {
    currentDateTime.value = dayjs().format('dddd, MMMM D, YYYY h:mm A')
  }, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>
