<template>
  <div class="space-y-5">
    <!-- Filters -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h3 class="font-semibold text-gray-800 mb-4">Filter Usage History</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Search Student</label>
          <div class="relative">
            <svg class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input
              v-model="search"
              type="text"
              placeholder="Name or barcode..."
              class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Date From</label>
          <input
            v-model="dateFrom"
            type="date"
            class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Date To</label>
          <input
            v-model="dateTo"
            type="date"
            class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Course</label>
          <select v-model="filterCourse" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Courses</option>
            <option v-for="c in uniqueCourses" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>
      </div>
      <div class="mt-3 flex items-center justify-between">
        <p class="text-sm text-gray-500">
          Showing <strong class="text-gray-800">{{ filteredHistory.length }}</strong> of <strong class="text-gray-800">{{ store.usageHistory.length }}</strong> records
        </p>
        <button @click="clearFilters" class="text-xs text-blue-600 hover:text-blue-800 font-medium">Clear Filters</button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
        <p class="text-2xl font-bold text-blue-700">{{ filteredHistory.length }}</p>
        <p class="text-xs text-gray-500 mt-1">Total Sessions</p>
      </div>
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
        <p class="text-2xl font-bold text-green-700">{{ totalHoursFiltered.toFixed(1) }}h</p>
        <p class="text-xs text-gray-500 mt-1">Total Hours Used</p>
      </div>
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
        <p class="text-2xl font-bold text-purple-700">{{ uniqueStudentsFiltered }}</p>
        <p class="text-xs text-gray-500 mt-1">Unique Students</p>
      </div>
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
        <p class="text-2xl font-bold text-orange-700">{{ avgHoursPerSession.toFixed(2) }}h</p>
        <p class="text-xs text-gray-500 mt-1">Avg per Session</p>
      </div>
    </div>

    <!-- History Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-5 border-b border-gray-100">
        <h3 class="font-semibold text-gray-800">Usage History Records</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-100 bg-gray-50">
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Barcode</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Time In</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Time Out</th>
              <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Hours Used</th>
              <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Remaining</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-if="paginatedHistory.length === 0">
              <td colspan="9" class="px-5 py-12 text-center">
                <svg class="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                <p class="text-gray-400">No usage records found</p>
              </td>
            </tr>
            <tr
              v-for="(record, idx) in paginatedHistory"
              :key="record.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-3.5 text-gray-400 text-xs">{{ (currentPage - 1) * pageSize + idx + 1 }}</td>
              <td class="px-5 py-3.5">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {{ getInitials(record.studentName) }}
                  </div>
                  <span class="font-medium text-gray-800">{{ record.studentName }}</span>
                </div>
              </td>
              <td class="px-5 py-3.5">
                <span class="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-lg">{{ record.studentBarcode }}</span>
              </td>
              <td class="px-5 py-3.5 text-gray-600">{{ record.course }}</td>
              <td class="px-5 py-3.5 text-gray-600">{{ formatDate(record.loginTime) }}</td>
              <td class="px-5 py-3.5">
                <span class="text-green-700 font-medium">{{ formatTime(record.loginTime) }}</span>
              </td>
              <td class="px-5 py-3.5">
                <span v-if="record.logoutTime" class="text-orange-700 font-medium">{{ formatTime(record.logoutTime) }}</span>
                <span v-else class="text-green-600 text-xs font-medium animate-pulse">● Online</span>
              </td>
              <td class="px-5 py-3.5 text-right">
                <span class="font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">{{ record.hoursUsed.toFixed(2) }}h</span>
              </td>
              <td class="px-5 py-3.5 text-right">
                <span
                  class="font-bold px-2.5 py-1 rounded-lg"
                  :class="record.remainingHours <= 10 ? 'text-red-700 bg-red-50' : record.remainingHours <= 30 ? 'text-amber-700 bg-amber-50' : 'text-green-700 bg-green-50'"
                >
                  {{ record.remainingHours.toFixed(2) }}h
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="filteredHistory.length > pageSize" class="p-5 border-t border-gray-100 flex items-center justify-between">
        <p class="text-sm text-gray-500">
          Page {{ currentPage }} of {{ totalPages }}
        </p>
        <div class="flex gap-2">
          <button
            @click="currentPage--"
            :disabled="currentPage <= 1"
            class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            Previous
          </button>
          <button
            v-for="p in visiblePages"
            :key="p"
            @click="currentPage = p"
            class="px-3 py-1.5 border rounded-lg text-sm transition-colors"
            :class="p === currentPage ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 hover:bg-gray-50'"
          >
            {{ p }}
          </button>
          <button
            @click="currentPage++"
            :disabled="currentPage >= totalPages"
            class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { store } from '../store'
import dayjs from 'dayjs'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'

dayjs.extend(isSameOrAfter)
dayjs.extend(isSameOrBefore)

const search = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const filterCourse = ref('')
const currentPage = ref(1)
const pageSize = 15

const uniqueCourses = computed(() => [...new Set(store.usageHistory.map(r => r.course))])

const filteredHistory = computed(() => {
  return store.usageHistory.filter(record => {
    const q = search.value.toLowerCase()
    const matchSearch = !q ||
      record.studentName.toLowerCase().includes(q) ||
      record.studentBarcode.toLowerCase().includes(q)
    
    const recordDate = dayjs(record.loginTime)
    const matchFrom = !dateFrom.value || recordDate.isSameOrAfter(dayjs(dateFrom.value), 'day')
    const matchTo = !dateTo.value || recordDate.isSameOrBefore(dayjs(dateTo.value), 'day')
    const matchCourse = !filterCourse.value || record.course === filterCourse.value

    return matchSearch && matchFrom && matchTo && matchCourse
  })
})

const paginatedHistory = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredHistory.value.slice(start, start + pageSize)
})

const totalPages = computed(() => Math.ceil(filteredHistory.value.length / pageSize))

const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

const totalHoursFiltered = computed(() =>
  filteredHistory.value.reduce((sum, r) => sum + r.hoursUsed, 0)
)

const uniqueStudentsFiltered = computed(() =>
  new Set(filteredHistory.value.map(r => r.studentId)).size
)

const avgHoursPerSession = computed(() => {
  if (filteredHistory.value.length === 0) return 0
  return totalHoursFiltered.value / filteredHistory.value.length
})

function clearFilters() {
  search.value = ''
  dateFrom.value = ''
  dateTo.value = ''
  filterCourse.value = ''
  currentPage.value = 1
}

function getInitials(name: string) {
  const parts = name.split(',')
  if (parts.length >= 2) {
    const lastName = parts[0].trim()
    const firstPart = parts[1].trim().split(' ')[0]
    return (firstPart[0] || '') + (lastName[0] || '')
  }
  return name.slice(0, 2).toUpperCase()
}

function formatDate(iso: string) {
  return dayjs(iso).format('MMM D, YYYY')
}

function formatTime(iso: string) {
  return dayjs(iso).format('h:mm A')
}
</script>
