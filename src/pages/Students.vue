<template>
  <div class="space-y-5">
    <!-- Header Actions -->
    <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div class="flex items-center gap-3 flex-1">
        <div class="relative flex-1 max-w-sm">
          <svg class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            v-model="search"
            type="text"
            placeholder="Search by name, barcode, course..."
            class="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select v-model="filterCourse" class="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Courses</option>
          <option v-for="c in uniqueCourses" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <button
        @click="openAddModal"
        class="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
        </svg>
        Add Student
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 class="font-semibold text-gray-800">Student Records</h3>
          <p class="text-xs text-gray-500 mt-0.5">{{ filteredStudents.length }} of {{ store.totalStudents }} students</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{{ store.currentSemester }}</span>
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
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Hours</th>
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-if="filteredStudents.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-gray-400">
                <svg class="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
                </svg>
                No students found
              </td>
            </tr>
            <tr
              v-for="student in filteredStudents"
              :key="student.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    :class="student.isLoggedIn ? 'bg-green-500' : 'bg-blue-500'"
                  >
                    {{ student.firstName[0] }}{{ student.lastName[0] }}
                  </div>
                  <div>
                    <p class="font-semibold text-gray-800">{{ student.lastName }}, {{ student.firstName }}</p>
                    <p class="text-xs text-gray-500">{{ student.middleName }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <span class="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-lg">{{ student.barcode }}</span>
              </td>
              <td class="px-5 py-4 text-gray-600 font-medium">{{ student.course }}</td>
              <td class="px-5 py-4 text-gray-500 text-xs max-w-32 truncate">{{ student.institute }}</td>
              <td class="px-5 py-4">
                <div class="min-w-28">
                  <div class="flex justify-between text-xs mb-1">
                    <span class="text-gray-500">{{ student.remainingHours.toFixed(1) }}h left</span>
                    <span class="text-gray-400">{{ student.usedHours.toFixed(1) }}/100</span>
                  </div>
                  <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getProgressColor(student.remainingHours)"
                      :style="{ width: (student.usedHours / student.totalHours * 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <span
                  v-if="student.isLoggedIn"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700"
                >
                  <div class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                  Online
                </span>
                <span
                  v-else-if="student.remainingHours <= 0"
                  class="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"
                >No Hours</span>
                <span
                  v-else-if="student.remainingHours <= 10"
                  class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700"
                >Low Hours</span>
                <span
                  v-else
                  class="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600"
                >Offline</span>
              </td>
              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-2">
                  <button
                    @click="viewHistory(student)"
                    class="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View History"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </button>
                  <button
                    @click="openEditModal(student)"
                    class="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </button>
                  <button
                    @click="confirmDelete(student)"
                    class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                    :disabled="student.isLoggedIn"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
          <div class="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-lg font-bold text-gray-800">{{ isEditing ? 'Edit Student' : 'Add New Student' }}</h3>
            <button @click="closeModal" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div class="p-6 space-y-4">
            <!-- Alert -->
            <div v-if="formError" class="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
              <svg class="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
              </svg>
              <p class="text-red-700 text-sm">{{ formError }}</p>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">Barcode / Student ID *</label>
                <input
                  v-model="form.barcode"
                  type="text"
                  placeholder="e.g. 2024-001"
                  class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">First Name *</label>
                <input v-model="form.firstName" type="text" placeholder="First Name" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">Last Name *</label>
                <input v-model="form.lastName" type="text" placeholder="Last Name" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div class="col-span-2">
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">Middle Name</label>
                <input v-model="form.middleName" type="text" placeholder="Middle Name" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">Course *</label>
                <select v-model="form.course" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Course</option>
                  <option v-for="c in courses" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-600 mb-1.5">Institute *</label>
                <select v-model="form.institute" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Institute</option>
                  <option v-for="inst in institutes" :key="inst" :value="inst">{{ inst }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="p-6 border-t border-gray-100 flex gap-3 justify-end">
            <button @click="closeModal" class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
            <button @click="submitForm" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors">
              {{ isEditing ? 'Save Changes' : 'Add Student' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Student History Modal -->
    <Teleport to="body">
      <div v-if="showHistoryModal && selectedStudent" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
          <div class="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-gray-800">Usage History</h3>
              <p class="text-xs text-gray-500 mt-0.5">{{ selectedStudent.firstName }} {{ selectedStudent.lastName }} · {{ selectedStudent.barcode }}</p>
            </div>
            <button @click="showHistoryModal = false" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <!-- Hours Summary -->
          <div class="p-5 border-b border-gray-100 bg-gray-50">
            <div class="grid grid-cols-3 gap-4">
              <div class="text-center">
                <p class="text-2xl font-bold text-blue-700">{{ selectedStudent.totalHours }}</p>
                <p class="text-xs text-gray-500">Total Allotted</p>
              </div>
              <div class="text-center">
                <p class="text-2xl font-bold text-red-600">{{ selectedStudent.usedHours.toFixed(1) }}</p>
                <p class="text-xs text-gray-500">Hours Used</p>
              </div>
              <div class="text-center">
                <p class="text-2xl font-bold text-green-600">{{ selectedStudent.remainingHours.toFixed(1) }}</p>
                <p class="text-xs text-gray-500">Hours Remaining</p>
              </div>
            </div>
            <div class="mt-3">
              <div class="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full bg-blue-500 transition-all"
                  :style="{ width: (selectedStudent.usedHours / selectedStudent.totalHours * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <div class="flex-1 overflow-y-auto p-5">
            <div v-if="studentHistory.length === 0" class="text-center py-8 text-gray-400">
              No usage history found
            </div>
            <table v-else class="w-full text-sm">
              <thead class="sticky top-0 bg-white">
                <tr class="border-b border-gray-100">
                  <th class="text-left pb-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                  <th class="text-left pb-3 text-xs font-semibold text-gray-500 uppercase">Time In</th>
                  <th class="text-left pb-3 text-xs font-semibold text-gray-500 uppercase">Time Out</th>
                  <th class="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">Hours Used</th>
                  <th class="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">Remaining</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="record in studentHistory" :key="record.id" class="hover:bg-gray-50">
                  <td class="py-3 text-gray-600">{{ formatDate(record.loginTime) }}</td>
                  <td class="py-3 text-gray-600">{{ formatTime(record.loginTime) }}</td>
                  <td class="py-3 text-gray-600">{{ record.logoutTime ? formatTime(record.logoutTime) : '—' }}</td>
                  <td class="py-3 text-right font-semibold text-blue-600">{{ record.hoursUsed.toFixed(2) }}h</td>
                  <td class="py-3 text-right font-semibold" :class="record.remainingHours <= 10 ? 'text-red-600' : 'text-green-600'">
                    {{ record.remainingHours.toFixed(2) }}h
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Delete Confirmation Modal -->
    <Teleport to="body">
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 text-center mb-2">Delete Student?</h3>
          <p class="text-sm text-gray-500 text-center mb-6">
            Are you sure you want to delete <strong>{{ studentToDelete?.firstName }} {{ studentToDelete?.lastName }}</strong>? This action cannot be undone.
          </p>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
            <button @click="executeDelete" class="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold">Delete</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Success Toast -->
    <Teleport to="body">
      <div v-if="toast.show" class="fixed bottom-6 right-6 z-50">
        <div
          class="flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg text-white text-sm font-medium transition-all"
          :class="toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'"
        >
          <svg v-if="toast.type === 'success'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
import { store, type Student } from '../store'
import dayjs from 'dayjs'
import axios from 'axios';
import { onMounted } from 'vue';
// import { useStudentStore } from '@/store';

onMounted(async () => {
    // This triggers the API call to http://127.0.0.1:8000/api/students
    if (typeof (store as any).fetchStudentsFromDatabase === 'function') {
        await (store as any).fetchStudentsFromDatabase();
    }
});

const search = ref('')
const filterCourse = ref('')
const showModal = ref(false)
const showHistoryModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const selectedStudent = ref<Student | null>(null)
const studentToDelete = ref<Student | null>(null)
const formError = ref('')

const toast = ref({ show: false, message: '', type: 'success' as 'success' | 'error' })

const courses = ['BSIT', 'BSCS', 'BSIS', 'BSCE', 'BSEE', 'BSME', 'BSN', 'BSBA', 'BSED', 'BSCRIM', 'BSA']
const institutes = [
  'Institute of Computing',
  'Institute of Engineering',
  'Institute of Nursing',
  'Institute of Business Administration',
  'Institute of Arts and Sciences',
  'Institute of Education',
  'Institute of Criminal Justice',
  'Institute of Accountancy',
]

const defaultForm = {
  barcode: '',
  firstName: '',
  lastName: '',
  middleName: '',
  course: '',
  institute: '',
}

const form = ref({ ...defaultForm })

const uniqueCourses = computed(() => [...new Set(store.students.map(s => s.course))])

const filteredStudents = computed(() => {
  return store.students.filter(student => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || 
      student.firstName.toLowerCase().includes(q) ||
      student.lastName.toLowerCase().includes(q) ||
      student.barcode.toLowerCase().includes(q) ||
      student.course.toLowerCase().includes(q)
    const matchCourse = !filterCourse.value || student.course === filterCourse.value
    return matchSearch && matchCourse
  })
})

const studentHistory = computed(() => {
  if (!selectedStudent.value) return []
  return store.getStudentHistory(selectedStudent.value.id)
})

function openAddModal() {
  isEditing.value = false
  editingId.value = null
  form.value = { ...defaultForm }
  formError.value = ''
  showModal.value = true
}

function openEditModal(student: Student) {
  isEditing.value = true
  editingId.value = student.id
  form.value = {
    barcode: student.barcode,
    firstName: student.firstName,
    lastName: student.lastName,
    middleName: student.middleName,
    course: student.course,
    institute: student.institute,
  }
  formError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  formError.value = ''
}

//NEW LINECODE
async function submitForm() {
    formError.value = '';

    // 1. Frontend validation check
    if (!form.value.barcode || !form.value.firstName || !form.value.lastName || !form.value.course || !form.value.institute) {
        formError.value = 'Please fill in all required fields.';
        return;
    }

    try {
        if (isEditing.value && editingId.value) {
            // --- EDIT / UPDATE STUDENT MODE ---
            // Points to your StudentController@update endpoint
            const response = await axios.put(`http://127.0.0.1:8000/api/students/${editingId.value}`, {
                barcode: form.value.barcode,
                first_name: form.value.firstName,     // <-- Map camelCase form fields to Laravel snake_case
                last_name: form.value.lastName,
                middle_name: form.value.middleName,
                course: form.value.course,
                institute: form.value.institute
            });

            showToast('Student updated successfully in database', 'success');

        } else {
            // --- ADD / CREATE NEW STUDENT MODE ---
            // Points directly to the secure store() controller function we built
            const response = await axios.post('http://127.0.0.1:8000/api/students', {
                barcode: form.value.barcode,
                first_name: form.value.firstName,     // <-- Map camelCase form fields to Laravel snake_case
                last_name: form.value.lastName,
                middle_name: form.value.middleName,
                course: form.value.course,
                institute: form.value.institute
            });

            showToast('Student successfully saved to database', 'success');
        }

      // 2. RE-FETCH FROM DATABASE (Forces your UI to reload fresh synced rows from MySQL instantly)

           await (store as any).fetchStudentsFromDatabase?.();
        // if (typeof store.fetchStudentsFromDatabase === 'function') {
        //     await store.fetchStudentsFromDatabase();
        // } else if (typeof fetchStudentsFromDatabase === 'function') {
        //     await fetchStudentsFromDatabase();
        // }

        closeModal();

    } catch (error: any) {
        // 3. Error Handling for validation conflicts (like duplicate names/barcodes)
        if (error.response && error.response.status === 422) {
            formError.value = error.response.data.message || 'Validation error occurred.';
        } else {
            formError.value = 'Failed to connect to backend server or save to MySQL database.';
            console.error('API Error:', error);
        }
    }
}
//END

// function submitForm() {
//   formError.value = ''
  
//   if (!form.value.barcode || !form.value.firstName || !form.value.lastName || !form.value.course || !form.value.institute) {
//     formError.value = 'Please fill in all required fields.'
//     return
//   }

//   if (isEditing.value && editingId.value) {
//     const result = store.updateStudent(editingId.value, form.value)
//     if (!result.success) {
//       formError.value = result.message
//       return
//     }
//     showToast(result.message, 'success')
//   } else {
//     const result = store.addStudent(form.value)
//     if (!result.success) {
//       formError.value = result.message
//       return
//     }
//     showToast(result.message, 'success')
//   }
//   closeModal()
// }

function viewHistory(student: Student) {
  selectedStudent.value = student
  showHistoryModal.value = true
}

function confirmDelete(student: Student) {
  studentToDelete.value = student
  showDeleteModal.value = true
}

function executeDelete() {
  if (!studentToDelete.value) return
  const result = store.deleteStudent(studentToDelete.value.id)
  showDeleteModal.value = false
  showToast(result.message, result.success ? 'success' : 'error')
}

function showToast(message: string, type: 'success' | 'error') {
  toast.value = { show: true, message, type }
  setTimeout(() => { toast.value.show = false }, 4000)
}

function getProgressColor(remaining: number) {
  if (remaining <= 0) return 'bg-red-500'
  if (remaining <= 10) return 'bg-amber-500'
  if (remaining <= 30) return 'bg-orange-400'
  return 'bg-blue-500'
}

function formatDate(iso: string) {
  return dayjs(iso).format('MMM D, YYYY')
}

function formatTime(iso: string) {
  return dayjs(iso).format('h:mm A')
}
</script>
