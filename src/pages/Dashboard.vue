<template>
  <div class="space-y-6">
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          <span class="text-3xl font-bold text-gray-800">{{ store.totalStudents }}</span>
        </div>
        <h3 class="text-sm font-medium text-gray-500">Total Students</h3>
        <p class="text-xs text-blue-600 mt-1 font-medium">Registered this semester</p>
      </div>

      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728M8.464 15.536a5 5 0 010-7.072m7.072 0a5 5 0 010 7.072M12 12h.01"/>
            </svg>
          </div>
          <span class="text-3xl font-bold text-gray-800">{{ store.activeStudents.length }}</span>
        </div>
        <h3 class="text-sm font-medium text-gray-500">Currently Online</h3>
        <p class="text-xs text-green-600 mt-1 font-medium">Active right now</p>
      </div>

      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <span class="text-3xl font-bold text-gray-800">{{ store.studentsWithLowHours.length }}</span>
        </div>
        <h3 class="text-sm font-medium text-gray-500">Low Hours Alert</h3>
        <p class="text-xs text-amber-600 mt-1 font-medium">≤ 10 hours remaining</p>
      </div>

      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
            </svg>
          </div>
          <span class="text-3xl font-bold text-gray-800">{{ store.studentsWithNoHours.length }}</span>
        </div>
        <h3 class="text-sm font-medium text-gray-500">No Hours Left</h3>
        <p class="text-xs text-red-600 mt-1 font-medium">Hours exhausted</p>
      </div>
    </div>

    <!-- Main Content Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Currently Online Students -->
      <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div class="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 class="font-semibold text-gray-800 text-base">Currently Online Students</h3>
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span class="text-sm text-gray-500">Live</span>
          </div>
        </div>
        <div class="p-5">
          <div v-if="store.activeStudents.length === 0" class="text-center py-10">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <p class="text-gray-400 text-sm">No students currently online</p>
            <p class="text-gray-300 text-xs mt-1">Students will appear here when they check in</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="student in store.activeStudents"
              :key="student.id"
              class="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100"
            >
              <div class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-white font-bold text-sm">{{ student.firstName[0] }}{{ student.lastName[0] }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-semibold text-gray-800 text-sm">{{ student.firstName }} {{ student.lastName }}</p>
                <p class="text-xs text-gray-500">{{ student.barcode }} · {{ student.course }}</p>
              </div>
              <div class="text-right flex-shrink-0">
                <p class="text-xs text-gray-500">Check-in</p>
                <p class="text-sm font-semibold text-green-700">{{ formatTime(student.loginTime) }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ formatDuration(student.loginTime) }} elapsed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Semester Info & Recent Scans -->
      <div class="space-y-5">
        <!-- Semester Progress -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 class="font-semibold text-gray-800 text-base mb-4">Semester Overview</h3>
          <div class="space-y-4">
            <div>
              <div class="flex justify-between text-xs text-gray-500 mb-1">
                <span>Avg. Hours Used</span>
                <span>{{ avgHoursUsed.toFixed(1) }} / 100 hrs</span>
              </div>
              <div class="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full bg-blue-500 transition-all duration-500"
                  :style="{ width: avgHoursUsed + '%' }"
                ></div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 pt-2">
              <div class="bg-blue-50 rounded-xl p-3 text-center">
                <p class="text-2xl font-bold text-blue-700">{{ store.totalStudents }}</p>
                <p class="text-xs text-blue-500 mt-0.5">Total Students</p>
              </div>
              <div class="bg-purple-50 rounded-xl p-3 text-center">
                <p class="text-2xl font-bold text-purple-700">100</p>
                <p class="text-xs text-purple-500 mt-0.5">Hours/Semester</p>
              </div>
              <div class="bg-green-50 rounded-xl p-3 text-center">
                <p class="text-2xl font-bold text-green-700">{{ totalUsageToday }}</p>
                <p class="text-xs text-green-500 mt-0.5">Sessions Today</p>
              </div>
              <div class="bg-orange-50 rounded-xl p-3 text-center">
                <p class="text-2xl font-bold text-orange-700">{{ store.usageHistory.length }}</p>
                <p class="text-xs text-orange-500 mt-0.5">Total Sessions</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Scan Activity -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 class="font-semibold text-gray-800 text-base mb-4">Recent Scan Activity</h3>
          <div v-if="store.scanLogs.length === 0" class="text-center py-6">
            <p class="text-gray-400 text-sm">No scans yet today</p>
          </div>
          <div v-else class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="(log, idx) in store.scanLogs.slice(0, 8)"
              :key="idx"
              class="flex items-center gap-3 p-2 rounded-lg"
              :class="log.action === 'check-in' ? 'bg-green-50' : 'bg-orange-50'"
            >
              <div
                class="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                :class="log.action === 'check-in' ? 'bg-green-500' : 'bg-orange-500'"
              >
                <svg v-if="log.action === 'check-in'" class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                </svg>
                <svg v-else class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-semibold text-gray-700 truncate">{{ log.studentName }}</p>
                <p class="text-xs text-gray-400">{{ formatTime(log.timestamp) }}</p>
              </div>
              <span
                class="text-xs font-medium px-2 py-0.5 rounded-full"
                :class="log.action === 'check-in' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'"
              >{{ log.action === 'check-in' ? 'IN' : 'OUT' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Low Hours Warning Table -->
    <div v-if="store.studentsWithLowHours.length > 0 || store.studentsWithNoHours.length > 0" class="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div class="p-5 border-b border-gray-100">
        <h3 class="font-semibold text-gray-800 text-base">⚠️ Hours Alert</h3>
        <p class="text-xs text-gray-500 mt-1">Students with critical hour levels</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-100">
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Barcode</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Used Hours</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Remaining</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="student in [...store.studentsWithNoHours, ...store.studentsWithLowHours]"
              :key="student.id"
              class="border-b border-gray-50 hover:bg-gray-50"
            >
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    :class="student.remainingHours <= 0 ? 'bg-red-500' : 'bg-amber-500'">
                    {{ student.firstName[0] }}{{ student.lastName[0] }}
                  </div>
                  <span class="font-medium text-gray-800">{{ student.firstName }} {{ student.lastName }}</span>
                </div>
              </td>
              <td class="px-5 py-3 text-gray-600 font-mono text-xs">{{ student.barcode }}</td>
              <td class="px-5 py-3 text-gray-600">{{ student.course }}</td>
              <td class="px-5 py-3">
                <div class="w-24">
                  <div class="flex justify-between text-xs mb-1">
                    <span class="text-gray-600">{{ student.usedHours }}h</span>
                  </div>
                  <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full"
                      :class="student.remainingHours <= 0 ? 'bg-red-500' : 'bg-amber-500'"
                      :style="{ width: (student.usedHours / student.totalHours * 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3">
                <span class="font-semibold" :class="student.remainingHours <= 0 ? 'text-red-600' : 'text-amber-600'">
                  {{ student.remainingHours.toFixed(1) }} hrs
                </span>
              </td>
              <td class="px-5 py-3">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-semibold"
                  :class="student.remainingHours <= 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'"
                >
                  {{ student.remainingHours <= 0 ? 'EXHAUSTED' : 'LOW' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- All Students Hours Overview -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div class="p-5 border-b border-gray-100">
        <h3 class="font-semibold text-gray-800 text-base">Students Hours Overview</h3>
      </div>
      <div class="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="student in store.students"
          :key="student.id"
          class="p-4 border border-gray-100 rounded-xl hover:border-blue-200 transition-colors"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              :class="getAvatarColor(student.remainingHours)"
            >
              {{ student.firstName[0] }}{{ student.lastName[0] }}
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-gray-800 truncate">{{ student.firstName }} {{ student.lastName }}</p>
              <p class="text-xs text-gray-500">{{ student.course }} · {{ student.barcode }}</p>
            </div>
            <div v-if="student.isLoggedIn" class="ml-auto">
              <div class="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-500">Hours Used</span>
              <span class="font-semibold" :class="getHoursColor(student.remainingHours)">
                {{ student.usedHours.toFixed(1) }} / {{ student.totalHours }} hrs
              </span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="getProgressColor(student.remainingHours)"
                :style="{ width: (student.usedHours / student.totalHours * 100) + '%' }"
              ></div>
            </div>
            <p class="text-xs mt-1" :class="getHoursColor(student.remainingHours)">
              {{ student.remainingHours.toFixed(1) }} hours remaining
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { store } from '../store'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

const tick = ref(0)
let timer: ReturnType<typeof setInterval>

onMounted(() => {
  timer = setInterval(() => { tick.value++ }, 30000)
})
onUnmounted(() => clearInterval(timer))

const avgHoursUsed = computed(() => {
  if (store.students.length === 0) return 0
  const total = store.students.reduce((sum, s) => sum + s.usedHours, 0)
  return (total / store.students.length / 100) * 100
})

const totalUsageToday = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return store.usageHistory.filter(r => r.date === today).length
})

function formatTime(iso: string | null) {
  if (!iso) return '--'
  return dayjs(iso).format('h:mm A')
}

function formatDuration(loginTime: string | null) {
  if (!loginTime) return ''
  const minutes = dayjs().diff(dayjs(loginTime), 'minute')
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function getAvatarColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  if (remaining <= 30) return 'bg-orange-400'
  return 'bg-blue-500'
}

function getHoursColor(remaining: number) {
  if (remaining <= 0) return 'text-red-600'
  if (remaining <= 10) return 'text-amber-600'
  if (remaining <= 30) return 'text-orange-500'
  return 'text-green-600'
}

function getProgressColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  if (remaining <= 30) return 'bg-orange-400'
  return 'bg-blue-500'
}
</script>
