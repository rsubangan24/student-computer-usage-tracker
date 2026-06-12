<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Scanner Card -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <h3 class="text-lg font-bold mb-1">Barcode Scanner</h3>
        <p class="text-blue-200 text-sm">Scan student barcode or type manually to check in / check out</p>
      </div>

      <div class="p-6">
        <!-- Scanner Input Area -->
        <div class="flex gap-3 mb-6">
          <div class="relative flex-1">
            <div class="absolute left-4 top-1/2 -translate-y-1/2">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8H3a2 2 0 00-2 2v10a2 2 0 002 2h3m3-14H5a2 2 0 00-2 2v10a2 2 0 002 2h4"/>
              </svg>
            </div>
            <input
              ref="barcodeInputRef"
              v-model="barcodeInput"
              @keydown.enter="processScan"
              type="text"
              placeholder="Scan or type barcode here..."
              class="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-blue-500 font-mono transition-colors"
              :class="[
                scanResult && scanResult.action === 'check-in' ? 'border-green-400 bg-green-50' : '',
                scanResult && scanResult.action === 'check-out' ? 'border-orange-400 bg-orange-50' : '',
                scanResult && scanResult.action === 'error' ? 'border-red-400 bg-red-50' : '',
              ]"
              autofocus
            />
          </div>
          <button
            @click="processScan"
            class="px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
            Scan
          </button>
        </div>

        <!-- Scan Result -->
        <transition name="result-fade">
          <div v-if="scanResult" class="rounded-xl p-5 mb-6 border-2"
            :class="{
              'bg-green-50 border-green-300': scanResult.action === 'check-in',
              'bg-orange-50 border-orange-300': scanResult.action === 'check-out',
              'bg-red-50 border-red-300': scanResult.action === 'error',
            }"
          >
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                :class="{
                  'bg-green-500': scanResult.action === 'check-in',
                  'bg-orange-500': scanResult.action === 'check-out',
                  'bg-red-500': scanResult.action === 'error',
                }"
              >
                <svg v-if="scanResult.action === 'check-in'" class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                </svg>
                <svg v-else-if="scanResult.action === 'check-out'" class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
                <svg v-else class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
              <div class="flex-1">
                <h4 class="font-bold text-gray-800 text-base mb-1">
                  {{ scanResult.action === 'check-in' ? '✅ Check-In Successful' : scanResult.action === 'check-out' ? '🚪 Check-Out Successful' : '❌ Scan Error' }}
                </h4>
                <p class="text-sm text-gray-600">{{ scanResult.message }}</p>

                <!-- Student Card if found -->
                <div v-if="scanResult.student" class="mt-4 bg-white rounded-xl p-4 border border-gray-200">
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <p class="text-xs text-gray-400 font-medium">Student Name</p>
                      <p class="text-sm font-semibold text-gray-800">{{ scanResult.student.firstName }} {{ scanResult.student.middleName }} {{ scanResult.student.lastName }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400 font-medium">Barcode</p>
                      <p class="text-sm font-mono font-semibold text-gray-800">{{ scanResult.student.barcode }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400 font-medium">Course</p>
                      <p class="text-sm font-semibold text-gray-800">{{ scanResult.student.course }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400 font-medium">Institute</p>
                      <p class="text-sm font-semibold text-gray-800 truncate">{{ scanResult.student.institute }}</p>
                    </div>
                    <div class="col-span-2">
                      <p class="text-xs text-gray-400 font-medium mb-1.5">Remaining Hours</p>
                      <div class="flex items-center gap-3">
                        <div class="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            class="h-full rounded-full transition-all"
                            :class="getProgressColor(scanResult.student.remainingHours)"
                            :style="{ width: (scanResult.student.remainingHours / scanResult.student.totalHours * 100) + '%' }"
                          ></div>
                        </div>
                        <span class="text-sm font-bold" :class="getHoursColor(scanResult.student.remainingHours)">
                          {{ scanResult.student.remainingHours.toFixed(2) }} / {{ scanResult.student.totalHours }} hrs
                        </span>
                      </div>
                    </div>
                    <div v-if="scanResult.action === 'check-in'" class="col-span-2 bg-blue-50 rounded-lg p-3">
                      <p class="text-xs text-blue-600 font-medium">⏱️ Session started at {{ formatTime(scanResult.student.loginTime) }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </transition>

        <!-- Quick Lookup -->
        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <div class="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <h4 class="text-sm font-semibold text-gray-700">Quick Student Lookup</h4>
          </div>
          <div class="p-4">
            <div class="relative mb-3">
              <input
                v-model="lookupSearch"
                type="text"
                placeholder="Search student to scan..."
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              <div
                v-for="student in lookupStudents"
                :key="student.id"
                @click="quickScan(student.barcode)"
                class="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-100"
              >
                <div
                  class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  :class="student.isLoggedIn ? 'bg-green-500' : 'bg-blue-500'"
                >
                  {{ student.firstName[0] }}{{ student.lastName[0] }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-gray-800">{{ student.firstName }} {{ student.lastName }}</p>
                  <p class="text-xs text-gray-500 font-mono">{{ student.barcode }} · {{ student.course }}</p>
                </div>
                <div class="text-right flex-shrink-0">
                  <span
                    class="text-xs font-semibold px-2.5 py-1 rounded-full"
                    :class="student.isLoggedIn ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'"
                  >
                    {{ student.isLoggedIn ? 'Check Out' : 'Check In' }}
                  </span>
                  <p class="text-xs text-gray-400 mt-0.5">{{ student.remainingHours.toFixed(1) }}h left</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Currently Online -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div class="p-5 border-b border-gray-100 flex items-center justify-between">
        <h3 class="font-semibold text-gray-800">Currently Online ({{ store.activeStudents.length }})</h3>
        <div class="flex items-center gap-1.5 text-green-600">
          <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span class="text-xs font-medium">Live</span>
        </div>
      </div>
      <div class="p-5">
        <div v-if="store.activeStudents.length === 0" class="text-center py-8 text-gray-400">
          <svg class="w-12 h-12 mx-auto mb-2 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728M8.464 15.536a5 5 0 010-7.072m7.072 0a5 5 0 010 7.072M12 12h.01"/>
          </svg>
          <p class="text-sm">No students currently online</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            v-for="student in store.activeStudents"
            :key="student.id"
            class="flex items-center gap-4 p-4 bg-green-50 border border-green-100 rounded-xl"
          >
            <div class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {{ student.firstName[0] }}{{ student.lastName[0] }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-gray-800 text-sm">{{ student.firstName }} {{ student.lastName }}</p>
              <p class="text-xs text-gray-500">{{ student.course }} · {{ student.barcode }}</p>
              <p class="text-xs text-green-600 mt-0.5">In since {{ formatTime(student.loginTime) }} · {{ formatDuration(student.loginTime) }}</p>
            </div>
            <button
              @click="quickScan(student.barcode)"
              class="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Check Out
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Scan Log -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div class="p-5 border-b border-gray-100 flex items-center justify-between">
        <h3 class="font-semibold text-gray-800">Scan Log</h3>
        <button v-if="store.scanLogs.length > 0" @click="store.scanLogs.splice(0)" class="text-xs text-red-500 hover:text-red-700">Clear</button>
      </div>
      <div class="p-5">
        <div v-if="store.scanLogs.length === 0" class="text-center py-8 text-gray-400 text-sm">
          No scans recorded yet
        </div>
        <div v-else class="space-y-2 max-h-72 overflow-y-auto">
          <div
            v-for="(log, idx) in store.scanLogs"
            :key="idx"
            class="flex items-center gap-4 p-3 rounded-xl border"
            :class="log.action === 'check-in' ? 'bg-green-50 border-green-100' : 'bg-orange-50 border-orange-100'"
          >
            <div
              class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white"
              :class="log.action === 'check-in' ? 'bg-green-500' : 'bg-orange-500'"
            >
              <svg v-if="log.action === 'check-in'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
              </svg>
              <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7"/>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-gray-800">{{ log.studentName }}</p>
              <p class="text-xs text-gray-500 font-mono">{{ log.barcode }}</p>
            </div>
            <div class="text-right">
              <span class="text-xs font-bold px-2.5 py-1 rounded-full"
                :class="log.action === 'check-in' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'"
              >
                {{ log.action === 'check-in' ? 'CHECK IN' : 'CHECK OUT' }}
              </span>
              <p class="text-xs text-gray-400 mt-1">{{ formatDateTime(log.timestamp) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { store } from '../store'
import dayjs from 'dayjs'

const barcodeInput = ref('')
const barcodeInputRef = ref<HTMLInputElement | null>(null)
const lookupSearch = ref('')
const scanResult = ref<{ success: boolean; action: string; message: string; student?: any } | null>(null)

let clearTimer: ReturnType<typeof setTimeout>

const lookupStudents = computed(() => {
  const q = lookupSearch.value.toLowerCase()
  return store.students.filter(s => {
    if (!q) return true
    return s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q) ||
      s.barcode.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q)
  }).slice(0, 8)
})

function processScan() {
  const barcode = barcodeInput.value.trim()
  if (!barcode) return

  const result = store.scanBarcode(barcode)
  scanResult.value = result
  barcodeInput.value = ''

  clearTimeout(clearTimer)
  clearTimer = setTimeout(() => {
    scanResult.value = null
  }, 8000)

  // Refocus input
  setTimeout(() => {
    barcodeInputRef.value?.focus()
  }, 100)
}

function quickScan(barcode: string) {
  barcodeInput.value = barcode
  processScan()
}

function formatTime(iso: string | null) {
  if (!iso) return '--'
  return dayjs(iso).format('h:mm A')
}

function formatDateTime(iso: string) {
  return dayjs(iso).format('MMM D, h:mm:ss A')
}

function formatDuration(loginTime: string | null) {
  if (!loginTime) return ''
  const minutes = dayjs().diff(dayjs(loginTime), 'minute')
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function getProgressColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  return 'bg-blue-500'
}

function getHoursColor(remaining: number) {
  if (remaining <= 0) return 'text-red-600'
  if (remaining <= 10) return 'text-amber-600'
  return 'text-green-600'
}
</script>

<style scoped>
.result-fade-enter-active,
.result-fade-leave-active {
  transition: all 0.3s ease;
}
.result-fade-enter-from,
.result-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
