# Laravel 12 Student Lab Management System — Setup Guide

## Prerequisites
- PHP 8.2+
- Composer
- Node.js 20+
- XAMPP (Apache + MySQL)
- Laravel Installer

---

## Step 1: Create Laravel 12 Project with Vue Starter Kit

```bash
composer global require laravel/installer
laravel new student-lab-system
```

When prompted:
- **Starter Kit**: Vue
- **TypeScript**: Yes
- **Testing**: PHPUnit
- **Database**: MySQL

---

## Step 2: Configure XAMPP Database

In `.env`:
```env
APP_NAME="Student Lab System"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=student_lab_db
DB_USERNAME=root
DB_PASSWORD=
```

Create database in phpMyAdmin: `student_lab_db`

---

## Step 3: Install Additional Packages

```bash
composer require laravel/sanctum
npm install dayjs vue-router@4
```

---

## Step 4: Database Migrations

### students table
```php
// database/migrations/xxxx_create_students_table.php
Schema::create('students', function (Blueprint $table) {
    $table->id();
    $table->string('barcode')->unique();
    $table->string('first_name');
    $table->string('last_name');
    $table->string('middle_name')->nullable();
    $table->string('course');
    $table->string('institute');
    $table->integer('total_hours')->default(100);
    $table->float('used_hours')->default(0);
    $table->float('remaining_hours')->default(100);
    $table->string('semester');
    $table->string('semester_year');
    $table->boolean('is_logged_in')->default(false);
    $table->timestamp('login_time')->nullable();
    $table->timestamps();
});
```

### usage_records table
```php
// database/migrations/xxxx_create_usage_records_table.php
Schema::create('usage_records', function (Blueprint $table) {
    $table->id();
    $table->foreignId('student_id')->constrained()->onDelete('cascade');
    $table->string('student_barcode');
    $table->string('student_name');
    $table->string('course');
    $table->string('institute');
    $table->timestamp('login_time');
    $table->timestamp('logout_time')->nullable();
    $table->float('hours_used')->default(0);
    $table->float('remaining_hours')->default(0);
    $table->date('date');
    $table->timestamps();
});
```

Run migrations:
```bash
php artisan migrate
```

---

## Step 5: Models

### Student Model
```php
// app/Models/Student.php
class Student extends Model {
    protected $fillable = [
        'barcode', 'first_name', 'last_name', 'middle_name',
        'course', 'institute', 'total_hours', 'used_hours',
        'remaining_hours', 'semester', 'semester_year',
        'is_logged_in', 'login_time'
    ];

    protected $casts = [
        'is_logged_in' => 'boolean',
        'login_time' => 'datetime',
    ];

    public function usageRecords() {
        return $this->hasMany(UsageRecord::class);
    }

    public static function getCurrentSemester(): string {
        $month = now()->month;
        return ($month >= 1 && $month <= 5)
            ? '1st Semester (January - May)'
            : '2nd Semester (August - December)';
    }

    public static function getCurrentSemesterKey(): string {
        $month = now()->month;
        $year = now()->year;
        return ($month >= 1 && $month <= 5) ? "1st-{$year}" : "2nd-{$year}";
    }
}
```

### UsageRecord Model
```php
// app/Models/UsageRecord.php
class UsageRecord extends Model {
    protected $fillable = [
        'student_id', 'student_barcode', 'student_name',
        'course', 'institute', 'login_time', 'logout_time',
        'hours_used', 'remaining_hours', 'date'
    ];

    protected $casts = [
        'login_time' => 'datetime',
        'logout_time' => 'datetime',
        'date' => 'date',
    ];

    public function student() {
        return $this->belongsTo(Student::class);
    }
}
```

---

## Step 6: Controllers

### StudentController
```php
// app/Http/Controllers/StudentController.php
class StudentController extends Controller {

    public function index() {
        return Student::orderBy('last_name')->get();
    }

    public function store(Request $request) {
        $request->validate([
            'barcode' => 'required|unique:students,barcode',
            'first_name' => 'required|string',
            'last_name' => 'required|string',
            'middle_name' => 'nullable|string',
            'course' => 'required|string',
            'institute' => 'required|string',
        ]);

        // Check duplicate name
        $duplicate = Student::where('first_name', $request->first_name)
            ->where('last_name', $request->last_name)
            ->where('middle_name', $request->middle_name)
            ->first();

        if ($duplicate) {
            return response()->json([
                'message' => "Student {$request->first_name} {$request->last_name} already exists with barcode {$duplicate->barcode}"
            ], 422);
        }

        $student = Student::create([
            ...$request->all(),
            'total_hours' => 100,
            'used_hours' => 0,
            'remaining_hours' => 100,
            'semester' => Student::getCurrentSemester(),
            'semester_year' => Student::getCurrentSemesterKey(),
        ]);

        return response()->json($student, 201);
    }

    public function update(Request $request, Student $student) {
        $request->validate([
            'barcode' => "required|unique:students,barcode,{$student->id}",
            'first_name' => 'required|string',
            'last_name' => 'required|string',
        ]);

        $student->update($request->all());
        return response()->json($student);
    }

    public function destroy(Student $student) {
        if ($student->is_logged_in) {
            return response()->json(['message' => 'Cannot delete a logged-in student'], 422);
        }
        $student->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
```

### ScannerController
```php
// app/Http/Controllers/ScannerController.php
class ScannerController extends Controller {

    public function scan(Request $request) {
        $request->validate(['barcode' => 'required|string']);

        $student = Student::where('barcode', $request->barcode)->first();

        if (!$student) {
            return response()->json(['action' => 'error', 'message' => 'Student not found'], 404);
        }

        if (!$student->is_logged_in) {
            return $this->checkIn($student);
        } else {
            return $this->checkOut($student);
        }
    }

    private function checkIn(Student $student) {
        if ($student->remaining_hours <= 0) {
            return response()->json(['action' => 'error', 'message' => 'No remaining hours'], 422);
        }

        $student->update([
            'is_logged_in' => true,
            'login_time' => now(),
        ]);

        return response()->json([
            'action' => 'check-in',
            'message' => "Welcome, {$student->first_name}! Check-in successful.",
            'student' => $student->fresh(),
        ]);
    }

    private function checkOut(Student $student) {
        $loginTime = $student->login_time;
        $logoutTime = now();
        $minutesUsed = $logoutTime->diffInMinutes($loginTime);
        $hoursUsed = round($minutesUsed / 60, 2);
        $actualHours = min($hoursUsed, $student->remaining_hours);
        $newUsed = min($student->used_hours + $actualHours, 100);
        $newRemaining = max($student->remaining_hours - $actualHours, 0);

        UsageRecord::create([
            'student_id' => $student->id,
            'student_barcode' => $student->barcode,
            'student_name' => "{$student->last_name}, {$student->first_name} {$student->middle_name}",
            'course' => $student->course,
            'institute' => $student->institute,
            'login_time' => $loginTime,
            'logout_time' => $logoutTime,
            'hours_used' => $actualHours,
            'remaining_hours' => $newRemaining,
            'date' => now()->toDateString(),
        ]);

        $student->update([
            'is_logged_in' => false,
            'login_time' => null,
            'used_hours' => $newUsed,
            'remaining_hours' => $newRemaining,
        ]);

        return response()->json([
            'action' => 'check-out',
            'message' => "Goodbye, {$student->first_name}! Used {$actualHours}h. Remaining: {$newRemaining}h.",
            'student' => $student->fresh(),
        ]);
    }
}
```

### SemesterController
```php
// app/Http/Controllers/SemesterController.php
class SemesterController extends Controller {

    public function refresh() {
        Student::query()->update([
            'used_hours' => 0,
            'remaining_hours' => 100,
            'semester' => Student::getCurrentSemester(),
            'semester_year' => Student::getCurrentSemesterKey(),
            'is_logged_in' => false,
            'login_time' => null,
        ]);

        return response()->json(['message' => 'Semester refreshed! All students reset to 100 hours.']);
    }
}
```

---

## Step 7: API Routes

```php
// routes/api.php
use App\Http\Controllers\StudentController;
use App\Http\Controllers\ScannerController;
use App\Http\Controllers\SemesterController;

Route::apiResource('students', StudentController::class);
Route::post('scan', [ScannerController::class, 'scan']);
Route::post('semester/refresh', [SemesterController::class, 'refresh']);
Route::get('students/{student}/history', [StudentController::class, 'history']);
Route::get('usage-history', [StudentController::class, 'allHistory']);
```

---

## Step 8: Scheduled Semester Reset (Optional)

```php
// app/Console/Kernel.php (or routes/console.php in Laravel 12)
Schedule::call(function () {
    // Check if semester ended and reset
    $month = now()->month;
    // End of May (semester 1) or end of December (semester 2)
    if ($month == 6 || $month == 1) {
        Student::query()->update([
            'used_hours' => 0,
            'remaining_hours' => 100,
            'semester' => Student::getCurrentSemester(),
            'semester_year' => Student::getCurrentSemesterKey(),
        ]);
    }
})->monthly();
```

---

## Step 9: Run the Application

```bash
# Terminal 1: Laravel backend
php artisan serve

# Terminal 2: Vite frontend
npm run dev
```

Access at: **http://localhost:8000**

---

## Tailwind CSS v4 Configuration

In `resources/css/app.css`:
```css
@import "tailwindcss";

@theme {
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
}
```

In `vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({ input: ['resources/js/app.ts'], refresh: true }),
        vue(),
        tailwindcss(),
    ],
});
```

---

## Database: phpMyAdmin (XAMPP)

1. Open **XAMPP Control Panel** → Start Apache + MySQL
2. Go to http://localhost/phpmyadmin
3. Create database: `student_lab_db`
4. Run `php artisan migrate`

---

## Features Summary

| Feature | Implementation |
|---------|---------------|
| Add Students | `POST /api/students` with duplicate check |
| Scan Barcode | `POST /api/scan` — auto check-in/check-out |
| Track Hours | Calculated on checkout, stored in `usage_records` |
| 100 hrs/semester | Default value, reset on semester refresh |
| Semester refresh | `POST /api/semester/refresh` |
| Usage History | `GET /api/students/{id}/history` |
| Low Hours Alert | Frontend filters `remaining_hours <= 10` |
