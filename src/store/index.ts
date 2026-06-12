import { reactive } from 'vue'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import isBetween from 'dayjs/plugin/isBetween'
import axios from 'axios';

dayjs.extend(duration)
dayjs.extend(isBetween)

export interface Student {
  id: number
  barcode: string
  firstName: string
  lastName: string
  middleName: string
  course: string
  institute: string
  totalHours: number
  usedHours: number
  remainingHours: number
  semester: string
  semesterYear: string
  isLoggedIn: boolean
  loginTime: string | null
  createdAt: string
}

export interface UsageRecord {
  id: number
  studentId: number
  studentBarcode: string
  studentName: string
  course: string
  institute: string
  loginTime: string
  logoutTime: string | null
  hoursUsed: number
  remainingHours: number
  date: string
}

export interface ScanLog {
  barcode: string
  timestamp: string
  action: 'check-in' | 'check-out'
  studentName: string
}

function getCurrentSemester(): string {
  const month = dayjs().month() + 1
  if (month >= 1 && month <= 5) return '1st Semester (January - May)'
  return '2nd Semester (August - December)'
}

function getCurrentSemesterKey(): string {
  const month = dayjs().month() + 1
  const year = dayjs().year()
  if (month >= 1 && month <= 5) return `1st-${year}`
  return `2nd-${year}`
}

const TOTAL_HOURS = 100

// function generateStudents(): Student[] {
//   const students: Student[] = [
//     {
//       id: 1,
//       barcode: '2024-001',
//       firstName: 'Juan',
//       lastName: 'Dela Cruz',
//       middleName: 'Santos',
//       course: 'BSIT',
//       institute: 'Institute of Computing',
//       totalHours: TOTAL_HOURS,
//       usedHours: 42,
//       remainingHours: 58,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(30, 'day').toISOString(),
//     },
//     {
//       id: 2,
//       barcode: '2024-002',
//       firstName: 'Maria',
//       lastName: 'Santos',
//       middleName: 'Reyes',
//       course: 'BSCS',
//       institute: 'Institute of Computing',
//       totalHours: TOTAL_HOURS,
//       usedHours: 75,
//       remainingHours: 25,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(28, 'day').toISOString(),
//     },
//     {
//       id: 3,
//       barcode: '2024-003',
//       firstName: 'Pedro',
//       lastName: 'Reyes',
//       middleName: 'Garcia',
//       course: 'BSCE',
//       institute: 'Institute of Engineering',
//       totalHours: TOTAL_HOURS,
//       usedHours: 15,
//       remainingHours: 85,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(25, 'day').toISOString(),
//     },
//     {
//       id: 4,
//       barcode: '2024-004',
//       firstName: 'Ana',
//       lastName: 'Gonzales',
//       middleName: 'Cruz',
//       course: 'BSN',
//       institute: 'Institute of Nursing',
//       totalHours: TOTAL_HOURS,
//       usedHours: 98,
//       remainingHours: 2,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(20, 'day').toISOString(),
//     },
//     {
//       id: 5,
//       barcode: '2024-005',
//       firstName: 'Carlo',
//       lastName: 'Mendoza',
//       middleName: 'Bautista',
//       course: 'BSBA',
//       institute: 'Institute of Business Administration',
//       totalHours: TOTAL_HOURS,
//       usedHours: 30,
//       remainingHours: 70,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(15, 'day').toISOString(),
//     },
//     {
//       id: 6,
//       barcode: '2024-006',
//       firstName: 'Rosa',
//       lastName: 'Flores',
//       middleName: 'Lopez',
//       course: 'BSIS',
//       institute: 'Institute of Computing',
//       totalHours: TOTAL_HOURS,
//       usedHours: 0,
//       remainingHours: 100,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(10, 'day').toISOString(),
//     },
//     {
//       id: 7,
//       barcode: '2024-007',
//       firstName: 'Miguel',
//       lastName: 'Torres',
//       middleName: 'Ramirez',
//       course: 'BSIT',
//       institute: 'Institute of Computing',
//       totalHours: TOTAL_HOURS,
//       usedHours: 55,
//       remainingHours: 45,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(8, 'day').toISOString(),
//     },
//     {
//       id: 8,
//       barcode: '2024-008',
//       firstName: 'Elena',
//       lastName: 'Villanueva',
//       middleName: 'Ramos',
//       course: 'BSEE',
//       institute: 'Institute of Engineering',
//       totalHours: TOTAL_HOURS,
//       usedHours: 8,
//       remainingHours: 92,
//       semester: getCurrentSemester(),
//       semesterYear: getCurrentSemesterKey(),
//       isLoggedIn: false,
//       loginTime: null,
//       createdAt: dayjs().subtract(5, 'day').toISOString(),
//     },
//   ]
//   return students
// }

function generateUsageHistory(students: Student[]): UsageRecord[] {
  const records: UsageRecord[] = []
  let id = 1

  students.forEach(student => {
    const sessions = Math.min(Math.floor(student.usedHours / 3), 8)
    let remaining = student.remainingHours + student.usedHours

    for (let i = 0; i < sessions; i++) {
      const daysAgo = (sessions - i) * 3 + 1
      const hoursUsed = Math.round((Math.random() * 2.5 + 0.5) * 100) / 100
      remaining = Math.max(0, remaining - hoursUsed)
      const loginTime = dayjs().subtract(daysAgo, 'day').hour(8 + (i % 8)).minute(0).toISOString()
      const logoutTime = dayjs(loginTime).add(Math.floor(hoursUsed * 60), 'minute').toISOString()

      records.push({
        id: id++,
        studentId: student.id,
        studentBarcode: student.barcode,
        studentName: `${student.lastName}, ${student.firstName} ${student.middleName}`,
        course: student.course,
        institute: student.institute,
        loginTime,
        logoutTime,
        hoursUsed,
        remainingHours: remaining,
        date: dayjs(loginTime).format('YYYY-MM-DD'),
      })
    }
  })

  return records.sort((a, b) => dayjs(b.loginTime).valueOf() - dayjs(a.loginTime).valueOf())
}

// const initialStudents = generateStudents()

export const store = reactive({
  // students: initialStudents as Student[],
  // usageHistory: generateUsageHistory(initialStudents) as UsageRecord[],
  students: [] as Student[],                      // <--- Change to empty array literal
  usageHistory: [] as UsageRecord[],
  scanLogs: [] as ScanLog[],
  nextStudentId: 1,
  nextUsageId: 1,
  currentSemester: getCurrentSemester(),
  currentSemesterKey: getCurrentSemesterKey(),

  get activeStudents(): Student[] {
    return this.students.filter((s: Student) => s.isLoggedIn)
  },

  get totalStudents(): number {
    return this.students.length
  },

  get studentsWithLowHours(): Student[] {
    return this.students.filter((s: Student) => s.remainingHours <= 10 && s.remainingHours > 0)
  },

  get studentsWithNoHours(): Student[] {
    return this.students.filter((s: Student) => s.remainingHours <= 0)
  },

  getStudentByBarcode(barcode: string): Student | undefined {
    return this.students.find((s: Student) => s.barcode === barcode)
  },

  getStudentHistory(studentId: number): UsageRecord[] {
    return this.usageHistory.filter((r: UsageRecord) => r.studentId === studentId)
  },

  addStudent(data: { barcode: string; firstName: string; lastName: string; middleName: string; course: string; institute: string }): { success: boolean; message: string } {
    // Check for duplicate barcode
    const existingBarcode = this.students.find((s: Student) => s.barcode === data.barcode)
    if (existingBarcode) {
      return { success: false, message: `⚠️ Duplicate! Barcode "${data.barcode}" already exists for ${existingBarcode.firstName} ${existingBarcode.lastName}.` }
    }

    // Check for duplicate full name
    const existingName = this.students.find(
      (s: Student) => s.firstName.toLowerCase() === data.firstName.toLowerCase() &&
        s.lastName.toLowerCase() === data.lastName.toLowerCase() &&
        s.middleName.toLowerCase() === data.middleName.toLowerCase()
    )
    if (existingName) {
      return { success: false, message: `⚠️ Duplicate! Student "${data.firstName} ${data.middleName} ${data.lastName}" already exists with barcode ${existingName.barcode}.` }
    }

    const newStudent: Student = {
      id: this.nextStudentId++,
      ...data,
      totalHours: TOTAL_HOURS,
      usedHours: 0,
      remainingHours: TOTAL_HOURS,
      semester: getCurrentSemester(),
      semesterYear: getCurrentSemesterKey(),
      isLoggedIn: false,
      loginTime: null,
      createdAt: dayjs().toISOString(),
    }
    this.students.push(newStudent)
    return { success: true, message: `✅ Student ${data.firstName} ${data.lastName} added successfully!` }
  },

  updateStudent(id: number, data: Partial<Student>): { success: boolean; message: string } {
    const index = this.students.findIndex((s: Student) => s.id === id)
    if (index === -1) return { success: false, message: 'Student not found' }

    if (data.barcode) {
      const existingBarcode = this.students.find((s: Student) => s.barcode === data.barcode && s.id !== id)
      if (existingBarcode) {
        return { success: false, message: `⚠️ Duplicate! Barcode "${data.barcode}" already exists for ${existingBarcode.firstName} ${existingBarcode.lastName}.` }
      }
    }

    this.students[index] = { ...this.students[index], ...data }
    return { success: true, message: '✅ Student updated successfully!' }
  },

  deleteStudent(id: number): { success: boolean; message: string } {
    const index = this.students.findIndex((s: Student) => s.id === id)
    if (index === -1) return { success: false, message: 'Student not found' }
    if (this.students[index].isLoggedIn) {
      return { success: false, message: '❌ Cannot delete a student who is currently logged in.' }
    }
    const name = `${this.students[index].firstName} ${this.students[index].lastName}`
    this.students.splice(index, 1)
    return { success: true, message: `✅ ${name} deleted successfully.` }
  },

  scanBarcode(barcode: string): { success: boolean; action: string; message: string; student?: Student } {
    const student = this.getStudentByBarcode(barcode)

    if (!student) {
      return { success: false, action: 'error', message: `❌ No student found with barcode: "${barcode}"` }
    }

    if (!student.isLoggedIn) {
      // CHECK IN
      if (student.remainingHours <= 0) {
        return { success: false, action: 'error', message: `❌ ${student.firstName} ${student.lastName} has no remaining hours for this semester!` }
      }

      const idx = this.students.findIndex((s: Student) => s.id === student.id)
      this.students[idx].isLoggedIn = true
      this.students[idx].loginTime = dayjs().toISOString()

      this.scanLogs.unshift({
        barcode,
        timestamp: dayjs().toISOString(),
        action: 'check-in',
        studentName: `${student.firstName} ${student.lastName}`,
      })

      return {
        success: true,
        action: 'check-in',
        message: `Welcome, ${student.firstName} ${student.lastName}! Check-in successful. You have ${student.remainingHours.toFixed(2)} hours remaining.`,
        student: this.students[idx],
      }
    } else {
      // CHECK OUT
      const idx = this.students.findIndex((s: Student) => s.id === student.id)
      const loginTime = dayjs(student.loginTime!)
      const logoutTime = dayjs()
      const minutesUsed = logoutTime.diff(loginTime, 'minute')
      const hoursUsed = Math.round((minutesUsed / 60) * 100) / 100
      const actualHoursUsed = Math.min(hoursUsed, student.remainingHours)
      const newUsedHours = Math.min(student.usedHours + actualHoursUsed, TOTAL_HOURS)
      const newRemainingHours = Math.max(student.remainingHours - actualHoursUsed, 0)

      const usageRecord: UsageRecord = {
        id: this.nextUsageId++,
        studentId: student.id,
        studentBarcode: student.barcode,
        studentName: `${student.lastName}, ${student.firstName} ${student.middleName}`,
        course: student.course,
        institute: student.institute,
        loginTime: student.loginTime!,
        logoutTime: logoutTime.toISOString(),
        hoursUsed: actualHoursUsed,
        remainingHours: newRemainingHours,
        date: dayjs().format('YYYY-MM-DD'),
      }

      this.usageHistory.unshift(usageRecord)

      this.students[idx].isLoggedIn = false
      this.students[idx].loginTime = null
      this.students[idx].usedHours = newUsedHours
      this.students[idx].remainingHours = newRemainingHours

      this.scanLogs.unshift({
        barcode,
        timestamp: dayjs().toISOString(),
        action: 'check-out',
        studentName: `${student.firstName} ${student.lastName}`,
      })

      return {
        success: true,
        action: 'check-out',
        message: `Goodbye, ${student.firstName} ${student.lastName}! Session: ${actualHoursUsed.toFixed(2)} hours. Remaining: ${newRemainingHours.toFixed(2)} hours.`,
        student: this.students[idx],
      }
    }
  },

  refreshSemester() {
    const newSemesterKey = getCurrentSemesterKey()
    const newSemester = getCurrentSemester()

    this.students.forEach((_: Student, idx: number) => {
      this.students[idx].usedHours = 0
      this.students[idx].remainingHours = TOTAL_HOURS
      this.students[idx].semester = newSemester
      this.students[idx].semesterYear = newSemesterKey
      this.students[idx].isLoggedIn = false
      this.students[idx].loginTime = null
    })

    this.currentSemester = newSemester
    this.currentSemesterKey = newSemesterKey
  },
  async fetchStudentsFromDatabase() {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/students');

      // This is the missing link! Assign the incoming database rows to your reactive state array
      this.students = response.data;

      console.log('Database rows synced to Vue state:', this.students);
    } catch (error) {
      console.error('Failed to pull records into frontend store:', error);
    }
  }
})


