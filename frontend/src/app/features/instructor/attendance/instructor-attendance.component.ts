import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import {
  AttendanceRosterRow,
  AttendanceStatus,
  InstructorAttendanceService,
  RecordAttendanceRequest
} from '@core/services/instructor-attendance.service';

interface InstructorClassOption {
  id: number;
  course?: { code: string; name: string };
  code?: string;
  name?: string;
}

@Component({
  selector: 'app-instructor-attendance',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './instructor-attendance.component.html',
  styleUrls: ['./instructor-attendance.component.scss']
})
export class InstructorAttendanceComponent implements OnInit {
  private attendanceService = inject(InstructorAttendanceService);
  private snackBar = inject(MatSnackBar);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  courses = signal<InstructorClassOption[]>([]);
  roster = signal<AttendanceRosterRow[]>([]);
  loading = signal(false);
  saving = signal(false);
  showStatistics = signal(false);
  statistics = signal<any>(null);
  loadingStats = signal(false);
  skipDraftLoad = false; // ✅ Flag to skip draft loading after save

  selectedClassId: number | null = null;
  selectedDate: Date = new Date();
  searchTerm = '';
  autoSaveInterval: any = null;
  lastAutoSave = signal<Date | null>(null); // Changed to signal to prevent ExpressionChanged error

  displayedColumns = ['stt', 'code', 'name', 'major', 'status', 'note'];

  statusOptions = [
    { value: 'present', label: 'Có mặt' },
    { value: 'absent', label: 'Vắng/không phép' },
    { value: 'excused', label: 'Có phép' },
    { value: 'late', label: 'Đi trễ' }
  ];

  filteredRoster = computed(() => {
    const keyword = this.searchTerm.trim().toLowerCase();
    if (!keyword) return this.roster();

    return this.roster().filter(
      (row) =>
        row.student_code.toLowerCase().includes(keyword) ||
        (row.full_name || '').toLowerCase().includes(keyword)
    );
  });

  allSelected = computed(() => this.roster().length > 0 && this.roster().every((row) => !!row.status));

  // ✅ Count students with selected status
  selectedCount = computed(() => this.roster().filter((row) => row.status && row.status.trim() !== '').length);
  
  // ✅ Count students without status
  unselectedCount = computed(() => this.roster().filter((row) => !row.status || row.status.trim() === '').length);

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      const classId = params['classId'];
      if (classId) {
        this.selectedClassId = Number(classId);
        // ✅ Set today's date when coming from schedule
        this.selectedDate = new Date();
      }
      this.loadCourses();
    });

    // Auto-save every 30 seconds
    this.autoSaveInterval = setInterval(() => {
      this.autoSaveDraft();
    }, 30000);
  }

  ngOnDestroy() {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }
  }

  loadCourses() {
    this.http.get<any>(`${environment.apiUrl}/instructor/classes`).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses.set(
            response.data.map((item: any) => ({
              id: item.id,
              code: item.course?.course_code || item.course?.code || item.code,
              name: item.course?.course_name || item.course?.name || item.name,
              course: item.course
            }))
          );
          if (!this.selectedClassId && this.courses().length) {
            this.selectedClassId = this.courses()[0].id;
          }
        }
        this.loadAttendance();
      },
      error: () => {
        this.snackBar.open('Không thể tải danh sách lớp học', 'Đóng', { duration: 3000 });
      }
    });
  }

  onClassChange(classId: number | null) {
    this.selectedClassId = classId;
    this.roster.set([]);
    this.loadAttendance();
    this.statistics.set(null);
  }

  loadAttendance() {
    if (!this.selectedClassId || !this.selectedDate) {
      this.roster.set([]);
      return;
    }

    this.loading.set(true);
    const dateStr = this.toDateString(this.selectedDate);

    this.attendanceService.getRoster(this.selectedClassId, dateStr).subscribe({
      next: (response) => {
        const roster = response.data?.roster || [];
        this.roster.set(
          roster.map((row) => ({
            ...row,
            status: (row.status || '') as AttendanceStatus
          }))
        );

        // ✅ Only load draft if NOT after a save operation
        if (!this.skipDraftLoad) {
          this.loadDraft();
        } else {
          this.skipDraftLoad = false; // Reset flag
        }
      },
      error: () => {
        this.snackBar.open('Lỗi tải danh sách sinh viên', 'Đóng', { duration: 3000 });
      },
      complete: () => this.loading.set(false)
    });
  }


  setStatus(studentId: number, status: AttendanceStatus) {
    this.roster.update((list) =>
      list.map((row) => (row.student_id === studentId ? { ...row, status } : row))
    );
    this.autoSaveDraft();
  }

  setNote(studentId: number, note: string) {
    this.roster.update((list) =>
      list.map((row) => (row.student_id === studentId ? { ...row, note } : row))
    );
    this.autoSaveDraft();
  }

  bulkMarkPresent() {
    this.roster.update((list) => list.map((row) => ({ ...row, status: 'present' as AttendanceStatus })));
  }

  resetStatuses() {
    this.roster.update((list) => list.map((row) => ({ ...row, status: '', note: '' })));
  }

  hasCourseSelected(): boolean {
    return !!this.selectedClassId;
  }

  /**
   * ============================================
   * SAVE ATTENDANCE - NEW LOGIC
   * ============================================
   * 
   * Key changes:
   * 1. Only sends students WITH selected status to backend
   * 2. Students WITHOUT status are NOT updated in database
   * 3. After save, reloads data to show current state
   * 4. Visual indicators show which students have status
   * 
   * User experience:
   * - Instructor selects status for some students
   * - Clicks "Save"
   * - Only selected students are saved
   * - UI refreshes to show saved data
   * - Students with status show green highlight
   * - Students without status remain unchanged in DB
   */
  saveAttendance() {
    if (!this.hasCourseSelected() || !this.selectedDate) {
      this.snackBar.open('Vui lòng chọn lớp và ngày học', 'Đóng', { duration: 3000 });
      return;
    }

    if (!this.roster().length) {
      this.snackBar.open('Không có sinh viên để điểm danh', 'Đóng', { duration: 3000 });
      return;
    }

    if (this.saving()) return; // Prevent double-submit

    // ✅ ONLY SEND STUDENTS WITH SELECTED STATUS
    const studentsWithStatus = this.roster().filter((row) => row.status && row.status.trim() !== '');
    
    if (studentsWithStatus.length === 0) {
      this.snackBar.open('Vui lòng chọn trạng thái cho ít nhất một sinh viên', 'Đóng', { duration: 3000 });
      return;
    }

    const unselectedCount = this.roster().length - studentsWithStatus.length;
    const confirmMsg = unselectedCount > 0
      ? `Bạn đã chọn trạng thái cho ${studentsWithStatus.length}/${this.roster().length} sinh viên.\n${unselectedCount} sinh viên chưa chọn sẽ KHÔNG được cập nhật.\nXác nhận lưu?`
      : `Xác nhận lưu điểm danh cho ${studentsWithStatus.length} sinh viên?`;

    if (!window.confirm(confirmMsg)) {
      return;
    }

    // ✅ Build payload with ONLY students that have status selected
    const payload: RecordAttendanceRequest = {
      schedule_id: this.selectedClassId!,
      date: this.toDateString(this.selectedDate),
      students: studentsWithStatus.map((row) => ({
        student_id: row.student_id,
        status: row.status as AttendanceStatus,
        note: row.note?.trim() || undefined
      }))
    };

    this.saving.set(true);
    const startTime = Date.now();
    
    this.attendanceService.recordAttendance(payload).subscribe({
      next: (response) => {
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        const recorded = response.data?.total_recorded || studentsWithStatus.length;
        const errors = response.data?.errors;
        
        if (errors && errors.length > 0) {
          this.snackBar.open(
            `Đã lưu ${recorded} sinh viên, ${errors.length} lỗi (${duration}s)`,
            'Xem chi tiết',
            { duration: 5000 }
          );
          console.warn('Attendance errors:', errors);
        } else {
          this.snackBar.open(
            `✅ Đã lưu điểm danh cho ${recorded} sinh viên (${duration}s)`,
            'Đóng',
            { duration: 3000 }
          );
        }
        
        this.clearDraft();
        
        // ✅ Set flag to skip draft loading on next roster load
        this.skipDraftLoad = true;
        
        // ✅ After save, reload attendance to show updated data
        // This will preserve the status of students who were marked
        this.loadAttendance();
        
        // ✅ ALWAYS refresh statistics after save (regardless of visibility)
        this.statistics.set(null);
        this.loadStatistics();
      },
      error: (err) => {
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        const errorMsg = err.error?.error?.message || 'Lưu điểm danh thất bại';
        this.snackBar.open(`${errorMsg} (${duration}s)`, 'Đóng', { duration: 5000 });
        console.error('Attendance save error:', err);
      },
      complete: () => this.saving.set(false)
    });
  }

  exportAttendance() {
    if (!this.selectedClassId) return;

    this.attendanceService.exportAttendance(this.selectedClassId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `diem-danh-${this.selectedClassId}-${Date.now()}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.snackBar.open('Xuất file thành công', 'Đóng', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Lỗi xuất file', 'Đóng', { duration: 3000 });
      }
    });
  }

  private toDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // ============================================
  // AUTO-SAVE DRAFT FUNCTIONALITY
  // ============================================

  private getDraftKey(): string {
    return `attendance_draft_${this.selectedClassId}_${this.toDateString(this.selectedDate)}`;
  }

  autoSaveDraft() {
    if (!this.selectedClassId || !this.roster().length) return;

    const hasChanges = this.roster().some(row => row.status || row.note);
    if (!hasChanges) return;

    // ✅ IMPROVED: Only save students with status or note to draft
    // This prevents restoring empty status for unchanged students
    const studentsWithData = this.roster().filter(row => row.status || row.note);

    const draft = {
      schedule_id: this.selectedClassId,
      date: this.toDateString(this.selectedDate),
      roster: studentsWithData, // ✅ Only save students with changes
      savedAt: new Date().toISOString()
    };

    localStorage.setItem(this.getDraftKey(), JSON.stringify(draft));
    this.lastAutoSave.set(new Date());
  }

  loadDraft() {
    const draftKey = this.getDraftKey();
    const draftData = localStorage.getItem(draftKey);

    if (!draftData) return;

    try {
      const draft = JSON.parse(draftData);
      const savedAt = new Date(draft.savedAt);
      const now = new Date();
      const hoursDiff = (now.getTime() - savedAt.getTime()) / (1000 * 60 * 60);

      // Only load draft if saved within last 24 hours
      if (hoursDiff > 24) {
        localStorage.removeItem(draftKey);
        return;
      }

      // Check if roster has unsaved changes
      const currentHasData = this.roster().some(row => row.status);
      if (currentHasData) return; // Don't overwrite existing data

      const shouldLoad = confirm(
        `Tìm thấy bản nháp điểm danh từ ${savedAt.toLocaleString('vi-VN')}. Bạn có muốn khôi phục không?`
      );

      if (shouldLoad) {
        // ✅ IMPROVED: Only restore students with status from draft
        // This prevents overwriting DB data with empty status
        const currentRoster = this.roster();
        const draftRoster = draft.roster || [];
        
        const mergedRoster = currentRoster.map(currentRow => {
          const draftRow = draftRoster.find((d: any) => d.student_id === currentRow.student_id);
          
          // If draft has status for this student, use it; otherwise keep current
          if (draftRow && (draftRow.status || draftRow.note)) {
            return {
              ...currentRow,
              status: draftRow.status || currentRow.status,
              note: draftRow.note || currentRow.note
            };
          }
          
          return currentRow;
        });
        
        this.roster.set(mergedRoster);
        this.snackBar.open('Đã khôi phục bản nháp', 'Đóng', { duration: 3000 });
      }
    } catch (error) {
      console.error('Error loading draft:', error);
      localStorage.removeItem(draftKey);
    }
  }

  clearDraft() {
    localStorage.removeItem(this.getDraftKey());
    this.lastAutoSave.set(null);
  }

  // ============================================
  // STATISTICS DASHBOARD
  // ============================================

  toggleStatistics() {
    this.showStatistics.update(v => !v);
    if (this.showStatistics() && !this.statistics()) {
      this.loadStatistics();
    }
  }

  loadStatistics() {
    if (!this.selectedClassId) return;

    this.loadingStats.set(true);
    this.attendanceService.getAttendanceSummary(this.selectedClassId, Date.now()).subscribe({
      next: (response) => {
        const summary = response.data?.summary || [];
        
        // Calculate statistics
        const stats = {
          totalStudents: summary.length,
          avgAttendanceRate: 0,
          highRisk: 0, // < 70%
          warning: 0, // 70-80%
          good: 0, // > 80%
          students: summary.map((s: any) => ({
            student_code: s.student?.student_code,
            full_name: s.student?.user?.full_name,
            total_sessions: s.total_sessions,
            present_count: s.present_count,
            absent_count: s.absent_count,
            late_count: s.late_count,
            excused_count: s.excused_count || 0,
            attendance_rate: s.total_sessions > 0 
              ? parseFloat(((s.present_count + s.late_count) / s.total_sessions * 100).toFixed(1))
              : 0
          }))
        };

        // Calculate averages and categorize
        let totalRate = 0;
        stats.students.forEach((s: any) => {
          const rate = s.attendance_rate;
          totalRate += rate;
          if (rate < 70) stats.highRisk++;
          else if (rate < 80) stats.warning++;
          else stats.good++;
        });

        stats.avgAttendanceRate = stats.totalStudents > 0 
          ? parseFloat((totalRate / stats.totalStudents).toFixed(1))
          : 0;

        this.statistics.set(stats);
      },
      error: () => {
        this.snackBar.open('Không thể tải thống kê', 'Đóng', { duration: 3000 });
      },
      complete: () => this.loadingStats.set(false)
    });
  }

  getAttendanceRateColor(rate: number): string {
    if (rate >= 80) return 'green';
    if (rate >= 70) return 'orange';
    return 'red';
  }
}
