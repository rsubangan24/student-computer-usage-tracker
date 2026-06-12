<template>
  <div class="space-y-6">
    <!-- Semester Management -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-bold mb-1">Semester Management</h3>
          <p class="text-blue-200 text-sm">Current: <span class="text-white font-semibold">{{ store.currentSemester }}</span></p>
          <p class="text-blue-200 text-xs mt-1">
            Semester 1: January – May &nbsp;|&nbsp; Semester 2: August – December
          </p>
        </div>
        <div class="flex gap-3">
          <button
            @click="showRefreshConfirm = true"
            class="px-5 py-2.5 bg-white text-blue-700 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-colors shadow-sm"
          >
            🔄 Refresh Semester Hours
          </button>
        </div>
      </div>
    </div>

    <!-- Overview Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h4 class="text-sm font-semibold text-gray-500 mb-4">Hours Distribution</h4>
        <div class="space-y-3">
          <div v-for="range in hoursDistribution" :key="range.label">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-600">{{ range.label }}</span>
              <span class="font-semibold text-gray-800">{{ range.count }} students</span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="range.color"
                :style="{ width: store.totalStudents > 0 ? (range.count / store.totalStudents * 100) + '%' : '0%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h4 class="text-sm font-semibold text-gray-500 mb-4">Usage by Course</h4>
        <div class="space-y-3">
          <div v-for="course in courseStats" :key="course.name">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-600 font-medium">{{ course.name }}</span>
              <span class="text-gray-500">{{ course.hours.toFixed(1) }}h used</span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full bg-blue-400 transition-all duration-500"
                :style="{ width: maxCourseHours > 0 ? (course.hours / maxCourseHours * 100) + '%' : '0%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h4 class="text-sm font-semibold text-gray-500 mb-4">Institute Statistics</h4>
        <div class="space-y-3">
          <div v-for="inst in instituteStats" :key="inst.name">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-600 truncate max-w-28">{{ inst.shortName }}</span>
              <span class="text-gray-500">{{ inst.students }} students</span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full bg-purple-400 transition-all duration-500"
                :style="{ width: store.totalStudents > 0 ? (inst.students / store.totalStudents * 100) + '%' : '0%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- All Students Hours Report -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div class="p-5 border-b border-gray-100 flex items-center justify-between">
        <h3 class="font-semibold text-gray-800">Student Hours Report — {{ store.currentSemester }}</h3>
        <div class="flex gap-3">
          <select v-model="reportSort" class="px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="remaining-asc">Remaining (Low First)</option>
            <option value="remaining-desc">Remaining (High First)</option>
            <option value="used-desc">Most Used</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-100 bg-gray-50">
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Barcode</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Institute</th>
              <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
              <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Used</th>
              <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Remaining</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Progress</th>
              <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr
              v-for="student in sortedStudents"
              :key="student.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-3.5">
                <div class="flex items-center gap-2.5">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    :class="getAvatarColor(student.remainingHours)"
                  >
                    {{ student.firstName[0] }}{{ student.lastName[0] }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">{{ student.lastName }}, {{ student.firstName }}</p>
                    <p class="text-xs text-gray-400">{{ student.middleName }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3.5">
                <span class="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-lg">{{ student.barcode }}</span>
              </td>
              <td class="px-5 py-3.5 text-gray-600 font-medium">{{ student.course }}</td>
              <td class="px-5 py-3.5 text-gray-500 text-xs max-w-36 truncate">{{ student.institute }}</td>
              <td class="px-5 py-3.5 text-center font-semibold text-gray-700">{{ student.totalHours }}h</td>
              <td class="px-5 py-3.5 text-center">
                <span class="font-semibold text-blue-700">{{ student.usedHours.toFixed(2) }}h</span>
              </td>
              <td class="px-5 py-3.5 text-center">
                <span class="font-bold" :class="getHoursColor(student.remainingHours)">
                  {{ student.remainingHours.toFixed(2) }}h
                </span>
              </td>
              <td class="px-5 py-3.5">
                <div class="min-w-24">
                  <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getProgressColor(student.remainingHours)"
                      :style="{ width: (student.usedHours / student.totalHours * 100) + '%' }"
                    ></div>
                  </div>
                  <p class="text-xs text-gray-400 mt-0.5">{{ (student.usedHours / student.totalHours * 100).toFixed(0) }}% used</p>
                </div>
              </td>
              <td class="px-5 py-3.5 text-center">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
                  :class="getStatusClass(student)"
                >
                  {{ getStatusLabel(student) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Totals Row -->
      <div class="p-5 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
        <p class="text-sm text-gray-600">
          <strong class="text-gray-800">{{ store.totalStudents }}</strong> students total
        </p>
        <div class="flex gap-6 text-sm">
          <span class="text-gray-600">Total Allotted: <strong class="text-gray-800">{{ store.totalStudents * 100 }}h</strong></span>
          <span class="text-blue-700">Used: <strong>{{ totalUsed.toFixed(1) }}h</strong></span>
          <span class="text-green-700">Remaining: <strong>{{ totalRemaining.toFixed(1) }}h</strong></span>
        </div>
      </div>
    </div>

    <!-- Daily Usage Chart (Bar) -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h3 class="font-semibold text-gray-800 mb-5">Daily Usage — Last 14 Days</h3>
      <div class="flex items-end gap-2 h-40 px-2">
        <div
          v-for="day in dailyUsage"
          :key="day.date"
          class="flex-1 flex flex-col items-center gap-1"
        >
          <span class="text-xs text-gray-500 font-medium">{{ day.hours.toFixed(1) }}</span>
          <div class="w-full relative flex-1 flex items-end">
            <div
              class="w-full rounded-t-lg bg-blue-400 hover:bg-blue-500 transition-colors cursor-pointer"
              :style="{ height: maxDailyHours > 0 ? (day.hours / maxDailyHours * 100) + '%' : '4px' }"
              :title="`${day.date}: ${day.hours.toFixed(1)} hours, ${day.sessions} sessions`"
            ></div>
          </div>
          <span class="text-xs text-gray-400 rotate-0">{{ day.shortDate }}</span>
        </div>
      </div>
      <div class="mt-3 flex items-center justify-center gap-4 text-xs text-gray-500">
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 bg-blue-400 rounded"></div>
          <span>Hours Used per Day</span>
        </div>
      </div>
    </div>

    <!-- Semester Refresh Confirmation Modal -->
    <Teleport to="body">
      <div v-if="showRefreshConfirm" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
          <div class="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 text-center mb-2">Refresh Semester Hours?</h3>
          <p class="text-sm text-gray-500 text-center mb-2">
            This will reset ALL students' hours back to <strong>100 hours</strong> for the new semester.
          </p>
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
            <p class="text-sm text-amber-700">
              ⚠️ <strong>Warning:</strong> All currently logged-in students will be checked out. This action cannot be undone.
            </p>
          </div>
          <div class="flex gap-3">
            <button @click="showRefreshConfirm = false" class="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
            <button @click="doRefreshSemester" class="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
              Yes, Refresh Semester
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Success Toast -->
    <Teleport to="body">
      <div v-if="toast.show" class="fixed bottom-6 right-6 z-50">
        <div class="flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg bg-green-600 text-white text-sm font-medium">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
          {{ toast.message }}
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { store } from '../store'
import dayjs from 'dayjs'

const showRefreshConfirm = ref(false)
const reportSort = ref('remaining-asc')
const toast = ref({ show: false, message: '' })

const sortedStudents = computed(() => {
  const students = [...store.students]
  switch (reportSort.value) {
    case 'remaining-asc': return students.sort((a, b) => a.remainingHours - b.remainingHours)
    case 'remaining-desc': return students.sort((a, b) => b.remainingHours - a.remainingHours)
    case 'used-desc': return students.sort((a, b) => b.usedHours - a.usedHours)
    case 'name': return students.sort((a, b) => a.lastName.localeCompare(b.lastName))
    default: return students
  }
})

const hoursDistribution = computed(() => [
  { label: '0 hours (Exhausted)', count: store.students.filter(s => s.remainingHours <= 0).length, color: 'bg-red-500' },
  { label: '1-10 hours (Critical)', count: store.students.filter(s => s.remainingHours > 0 && s.remainingHours <= 10).length, color: 'bg-orange-500' },
  { label: '11-30 hours (Low)', count: store.students.filter(s => s.remainingHours > 10 && s.remainingHours <= 30).length, color: 'bg-amber-400' },
  { label: '31-70 hours (Good)', count: store.students.filter(s => s.remainingHours > 30 && s.remainingHours <= 70).length, color: 'bg-blue-400' },
  { label: '71-100 hours (Full)', count: store.students.filter(s => s.remainingHours > 70).length, color: 'bg-green-500' },
])

const courseStats = computed(() => {
  const map: Record<string, number> = {}
  store.usageHistory.forEach(r => {
    map[r.course] = (map[r.course] || 0) + r.hoursUsed
  })
  return Object.entries(map)
    .map(([name, hours]) => ({ name, hours }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 5)
})

const maxCourseHours = computed(() => Math.max(...courseStats.value.map(c => c.hours), 1))

const instituteStats = computed(() => {
  const map: Record<string, number> = {}
  store.students.forEach(s => {
    map[s.institute] = (map[s.institute] || 0) + 1
  })
  return Object.entries(map)
    .map(([name, students]) => ({
      name,
      shortName: name.replace('Institute of ', ''),
      students,
    }))
    .sort((a, b) => b.students - a.students)
})

const dailyUsage = computed(() => {
  const days: Array<{ date: string; shortDate: string; hours: number; sessions: number }> = []
  for (let i = 13; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
    const records = store.usageHistory.filter(r => r.date === date)
    days.push({
      date,
      shortDate: dayjs(date).format('M/D'),
      hours: records.reduce((sum, r) => sum + r.hoursUsed, 0),
      sessions: records.length,
    })
  }
  return days
})

const maxDailyHours = computed(() => Math.max(...dailyUsage.value.map(d => d.hours), 1))

const totalUsed = computed(() => store.students.reduce((sum, s) => sum + s.usedHours, 0))
const totalRemaining = computed(() => store.students.reduce((sum, s) => sum + s.remainingHours, 0))

function doRefreshSemester() {
  store.refreshSemester()
  showRefreshConfirm.value = false
  toast.value = { show: true, message: 'Semester refreshed! All students reset to 100 hours.' }
  setTimeout(() => { toast.value.show = false }, 4000)
}

function getAvatarColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  return 'bg-blue-500'
}

function getHoursColor(remaining: number) {
  if (remaining <= 0) return 'text-red-600'
  if (remaining <= 10) return 'text-amber-600'
  return 'text-green-600'
}

function getProgressColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  if (remaining <= 30) return 'bg-orange-400'
  return 'bg-blue-500'
}

function getStatusLabel(student: any) {
  if (student.isLoggedIn) return 'Online'
  if (student.remainingHours <= 0) return 'Exhausted'
  if (student.remainingHours <= 10) return 'Low'
  return 'Active'
}

function getStatusClass(student: any) {
  if (student.isLoggedIn) return 'bg-green-100 text-green-700'
  if (student.remainingHours <= 0) return 'bg-red-100 text-red-700'
  if (student.remainingHours <= 10) return 'bg-amber-100 text-amber-700'
  return 'bg-gray-100 text-gray-600'
}
</script>
