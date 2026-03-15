import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { environment } from '../../../../environments/environment';

interface Course {
  id: number;
  schedule_id?: number;
  code: string;
  name: string;
  credits: number;
  student_count: number;
}

interface StudentGrade {
  id: number;
  student_code: string;
  full_name: string;
  email: string;
  enrollment_status: string;
  attendance_score: number | null;
  midterm_score: number | null;
  final_score: number | null;
  total_score: number | null;
  letter_grade: string | null;
  grade_status: string | null;
  last_updated: string | null;
  isEditing?: boolean;
  originalData?: Partial<StudentGrade>;
}

@Component({
  selector: 'app-instructor-grades',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatInputModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="grades-container">
      <!-- Course Selection View -->
      @if (!selectedCourse()) {
        <mat-card class="courses-card">
          <mat-card-header>
            <mat-card-title style="color:rgb(14, 14, 14);"> 
              Quản lý điểm số - Chọn lớp học
            </mat-card-title>
          </mat-card-header>

          <mat-card-content>
            @if (loading()) {
              <div class="loading-container">
                <mat-spinner></mat-spinner>
                <p>Đang tải danh sách lớp...</p>
              </div>
            } @else if (courses().length === 0) {
              <div class="empty-state">
                <mat-icon>info</mat-icon>
                <p>Bạn chưa được phân công giảng dạy lớp nào</p>
              </div>
            } @else {
              <div class="courses-grid">
                @for (course of courses(); track course.schedule_id || course.id) {
                  <mat-card class="course-item" (click)="selectCourse(course)">
                    <mat-card-header>
                      <mat-card-title style="color:rgb(14, 14, 14);">{{ course.code }} (Lớp: {{ course.schedule_id || course.id }})</mat-card-title>
                      <mat-card-subtitle>{{ course.name }}</mat-card-subtitle>
                    </mat-card-header>
                    <mat-card-content>
                      <div class="course-info">
                        <div class="info-item">
                          <mat-icon>credit_card</mat-icon>
                          <span>{{ course.credits }} tín chỉ</span>
                        </div>
                        <div class="info-item">
                          <mat-icon>people</mat-icon>
                          <span>{{ course.student_count }} sinh viên</span>
                        </div>
                      </div>
                    </mat-card-content>
                    <mat-card-actions>
                      <button mat-raised-button color="primary">
                        <mat-icon>edit</mat-icon>
                        Nhập điểm
                      </button>
                    </mat-card-actions>
                  </mat-card>
                }
              </div>
            }
          </mat-card-content>
        </mat-card>
      }

      <!-- Grade Management View -->
      @if (selectedCourse()) {
        <mat-card class="grades-card">
          <mat-card-header>
            <div class="header-content">
              <div class="title-section">
                <button mat-icon-button (click)="backToCourses()" class="back-button">
                  <mat-icon>arrow_back</mat-icon>
                </button>
                <div>
                  <mat-card-title>
                    {{ selectedCourse()?.code }} (Lớp: {{ selectedCourse()?.schedule_id || selectedCourse()?.id }}) - {{ selectedCourse()?.name }}
                  </mat-card-title>
                  <mat-card-subtitle>
                    Quản lý điểm số sinh viên
                  </mat-card-subtitle>
                </div>
              </div>
              <div class="action-buttons">
                @if (hasEditedGrades()) {
                  <button 
                    mat-raised-button 
                    color="primary"
                    (click)="saveAllGrades()"
                    [disabled]="saving()">
                    <mat-icon>save</mat-icon>
                    Lưu tất cả ({{ getEditedCount() }})
                  </button>
                }
              </div>
            </div>
          </mat-card-header>

          <mat-card-content>
            @if (loading()) {
              <div class="loading-container">
                <mat-spinner></mat-spinner>
                <p>Đang tải danh sách sinh viên...</p>
              </div>
            } @else if (students().length === 0) {
              <div class="empty-state">
                <mat-icon>info</mat-icon>
                <p>Lớp này chưa có sinh viên</p>
              </div>
            } @else {
              <div class="table-container">
                <table mat-table [dataSource]="students()" class="grades-table">
                  <!-- Student Code Column -->
                  <ng-container matColumnDef="student_code">
                    <th mat-header-cell *matHeaderCellDef>MSSV</th>
                    <td mat-cell *matCellDef="let student">{{ student.student_code }}</td>
                  </ng-container>

                  <!-- Full Name Column -->
                  <ng-container matColumnDef="full_name">
                    <th mat-header-cell *matHeaderCellDef>Họ tên</th>
                    <td mat-cell *matCellDef="let student">{{ student.full_name }}</td>
                  </ng-container>

                  <!-- Attendance Score Column -->
                  <ng-container matColumnDef="attendance_score">
                    <th mat-header-cell *matHeaderCellDef>
                      Chuyên cần<br><span class="weight-label">(10%)</span>
                    </th>
                    <td mat-cell *matCellDef="let student">
                      @if (student.isEditing) {
                        <input 
                          type="number" 
                          class="score-input"
                          [class.edited]="student.isEditing"
                          [(ngModel)]="student.attendance_score"
                          (blur)="onScoreChange(student, 'attendance_score', $event)"
                          min="0" max="10" step="0.1" placeholder="0.0">
                      } @else {
                        <span class="score-display">{{ student.attendance_score !== null ? student.attendance_score.toFixed(2) : '-' }}</span>
                      }
                    </td>
                  </ng-container>

                  <!-- Midterm Score Column -->
                  <ng-container matColumnDef="midterm_score">
                    <th mat-header-cell *matHeaderCellDef>
                      Giữa kỳ<br><span class="weight-label">(30%)</span>
                    </th>
                    <td mat-cell *matCellDef="let student">
                      @if (student.isEditing) {
                        <input 
                          type="number" 
                          class="score-input"
                          [class.edited]="student.isEditing"
                          [(ngModel)]="student.midterm_score"
                          (blur)="onScoreChange(student, 'midterm_score', $event)"
                          min="0" max="10" step="0.1" placeholder="0.0">
                      } @else {
                        <span class="score-display">{{ student.midterm_score !== null ? student.midterm_score.toFixed(2) : '-' }}</span>
                      }
                    </td>
                  </ng-container>

                  <!-- Final Score Column -->
                  <ng-container matColumnDef="final_score">
                    <th mat-header-cell *matHeaderCellDef>
                      Cuối kỳ<br><span class="weight-label">(60%)</span>
                    </th>
                    <td mat-cell *matCellDef="let student">
                      @if (student.isEditing) {
                        <input 
                          type="number" 
                          class="score-input"
                          [class.edited]="student.isEditing"
                          [(ngModel)]="student.final_score"
                          (blur)="onScoreChange(student, 'final_score', $event)"
                          min="0" max="10" step="0.1" placeholder="0.0">
                      } @else {
                        <span class="score-display">{{ student.final_score !== null ? student.final_score.toFixed(2) : '-' }}</span>
                      }
                    </td>
                  </ng-container>

                  <!-- Total Score Column -->
                  <ng-container matColumnDef="total_score">
                    <th mat-header-cell *matHeaderCellDef>Tổng kết</th>
                    <td mat-cell *matCellDef="let student" class="total-score">
                      {{ student.total_score !== null ? student.total_score.toFixed(2) : '-' }}
                    </td>
                  </ng-container>

                  <!-- Letter Grade Column -->
                  <ng-container matColumnDef="letter_grade">
                    <th mat-header-cell *matHeaderCellDef>Xếp loại</th>
                    <td mat-cell *matCellDef="let student">
                      <mat-chip [class]="'grade-' + (student.letter_grade || 'none')">
                        {{ student.letter_grade || '-' }}
                      </mat-chip>
                    </td>
                  </ng-container>

                  <!-- Status Column -->
                  <ng-container matColumnDef="grade_status">
                    <th mat-header-cell *matHeaderCellDef>Kết quả</th>
                    <td mat-cell *matCellDef="let student">
                      <mat-chip [class]="'status-' + (student.grade_status || 'pending')">
                        {{ getStatusText(student.grade_status) }}
                      </mat-chip>
                    </td>
                  </ng-container>

                  <!-- Actions Column -->
                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef>Thao tác</th>
                    <td mat-cell *matCellDef="let student">
                      @if (student.isEditing) {
                        <button mat-icon-button color="primary" (click)="saveGrade(student)" [disabled]="saving()" matTooltip="Lưu">
                          <mat-icon>save</mat-icon>
                        </button>
                        <button mat-icon-button color="warn" (click)="cancelEdit(student)" [disabled]="saving()" matTooltip="Hủy">
                          <mat-icon>cancel</mat-icon>
                        </button>
                      } @else {
                        <button mat-icon-button color="accent" (click)="startEdit(student)" matTooltip="Sửa điểm">
                          <mat-icon>edit</mat-icon>
                        </button>
                      }
                    </td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="displayedColumns; sticky: true"></tr>
                  <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                </table>
              </div>

              <div class="summary-info">
                <mat-icon>info</mat-icon>
                <span>
                  Tổng: <strong>{{ students().length }}</strong> sinh viên | 
                  Đã chỉnh sửa: <strong>{{ getEditedCount() }}</strong>
                </span>
              </div>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .grades-container {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
    }

    .courses-card, .grades-card {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 24px;
      font-weight: 500;
    }

    .courses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 24px;
    }

    .course-item {
      cursor: pointer;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .course-item:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border-color: #1976d2;
    }

    .course-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 12px;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #666;
    }

    .info-item mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .back-button {
      color: #1976d2;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
    }

    .table-container {
      overflow-x: auto;
      margin-top: 20px;
    }

    .grades-table {
      width: 100%;
      background: white;
    }

    .grades-table th {
      background-color: #f5f5f5;
      font-weight: 600;
      text-align: center;
      padding: 16px 8px;
    }

    .grades-table td {
      text-align: center;
      padding: 12px 8px;
    }

    .weight-label {
      font-size: 11px;
      color: #666;
      font-weight: normal;
    }

    .score-input {
      width: 80px;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      text-align: center;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .score-input:focus {
      outline: none;
      border-color: #1976d2;
      box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.1);
    }

    .score-input.edited {
      background-color: #fff3cd;
      border-color: #ff9800;
    }

    .total-score {
      font-weight: 600;
      color: #1976d2;
      font-size: 15px;
    }

    mat-chip {
      font-weight: 500;
    }

    .score-display {
      display: inline-block;
      padding: 4px 8px;
      font-size: 14px;
      color: #333;
    }

    .grade-A\\+, .grade-A {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .grade-B\\+, .grade-B {
      background-color: #8bc34a !important;
      color: white !important;
    }

    .grade-C\\+, .grade-C {
      background-color: #ffc107 !important;
      color: #333 !important;
    }

    .grade-D\\+, .grade-D {
      background-color: #ff9800 !important;
      color: white !important;
    }

    .grade-F {
      background-color: #f44336 !important;
      color: white !important;
    }

    .status-passed {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .status-failed {
      background-color: #f44336 !important;
      color: white !important;
    }

    .status-pending {
      background-color: #9e9e9e !important;
      color: white !important;
    }

    .check-icon {
      color: #4caf50;
    }

    .summary-info {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 16px;
      padding: 12px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .loading-container, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #666;
    }

    .loading-container mat-spinner {
      margin-bottom: 16px;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #bbb;
      margin-bottom: 16px;
    }

    @media (max-width: 768px) {
      .grades-container {
        padding: 12px;
      }

      .courses-grid {
        grid-template-columns: 1fr;
      }

      .header-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .action-buttons {
        width: 100%;
      }

      .action-buttons button {
        flex: 1;
      }
    }
  `]
})
export class InstructorGradesComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  courses = signal<Course[]>([]);
  selectedCourse = signal<Course | null>(null);
  students = signal<StudentGrade[]>([]);
  loading = signal(false);
  saving = signal(false);

  displayedColumns = [
    'student_code',
    'full_name',
    'attendance_score',
    'midterm_score',
    'final_score',
    'total_score',
    'letter_grade',
    'grade_status',
    'actions'
  ];

  ngOnInit() {
    this.loadCourses();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  loadCourses() {
    this.loading.set(true);
    this.http.get<any>(`${environment.apiUrl}/instructors/grades/courses`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.courses.set(response.data || []);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading courses:', error);
        this.snackBar.open('Lỗi tải danh sách lớp', 'Đóng', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  selectCourse(course: Course) {
    this.selectedCourse.set(course);
    this.loadStudents(course.id);
  }

  backToCourses() {
    this.selectedCourse.set(null);
    this.students.set([]);
  }

  loadStudents(courseId: number) {
    this.loading.set(true);
    this.http.get<any>(`${environment.apiUrl}/instructors/grades/course/${courseId}/students`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        if (response.success) {
          const studentsData = response.data.map((student: any) => ({
            ...student,
            // Parse number fields from string
            attendance_score: student.attendance_score ? parseFloat(student.attendance_score) : null,
            midterm_score: student.midterm_score ? parseFloat(student.midterm_score) : null,
            final_score: student.final_score ? parseFloat(student.final_score) : null,
            total_score: student.total_score ? parseFloat(student.total_score) : null,
            isEditing: false,
            originalData: { 
              ...student,
              attendance_score: student.attendance_score ? parseFloat(student.attendance_score) : null,
              midterm_score: student.midterm_score ? parseFloat(student.midterm_score) : null,
              final_score: student.final_score ? parseFloat(student.final_score) : null,
              total_score: student.total_score ? parseFloat(student.total_score) : null
            }
          }));
          this.students.set(studentsData);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading students:', error);
        this.snackBar.open('Lỗi tải danh sách sinh viên', 'Đóng', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  onScoreChange(student: StudentGrade, field: string, event: any) {
    const value = event.target.value;
    
    // Validate score range
    if (value !== '' && value !== null) {
      const score = parseFloat(value);
      if (isNaN(score) || score < 0 || score > 10) {
        this.snackBar.open('Điểm phải nằm trong khoảng 0-10', 'Đóng', { duration: 2000 });
        event.target.value = student.originalData?.[field as keyof StudentGrade] || '';
        return;
      }
    }

    // Update student data
    (student as any)[field] = value === '' ? null : parseFloat(value);

    // Recalculate total score and status
    this.updateCalculatedFields(student);
  }

  startEdit(student: StudentGrade) {
    student.isEditing = true;
    student.originalData = { ...student };
  }

  updateCalculatedFields(student: StudentGrade) {
    const attendance = student.attendance_score || 0;
    const midterm = student.midterm_score || 0;
    const final = student.final_score || 0;

    // Calculate total score
    student.total_score = this.calculateTotalScore(attendance, midterm, final);

    // Determine letter grade
    student.letter_grade = this.getLetterGrade(student.total_score);

    // Determine status
    student.grade_status = student.total_score >= 4.0 ? 'passed' : 'failed';
  }

  calculateTotalScore(attendance: number, midterm: number, final: number): number {
    return attendance * 0.1 + midterm * 0.3 + final * 0.6;
  }

  getLetterGrade(score: number): string {
    if (score >= 9.0) return 'A+';
    if (score >= 8.5) return 'A';
    if (score >= 8.0) return 'B+';
    if (score >= 7.0) return 'B';
    if (score >= 6.5) return 'C+';
    if (score >= 5.5) return 'C';
    if (score >= 5.0) return 'D+';
    if (score >= 4.0) return 'D';
    return 'F';
  }

  saveGrade(student: StudentGrade) {
    if (!this.selectedCourse()) return;

    this.saving.set(true);
    const payload = {
      attendance_score: student.attendance_score,
      midterm_score: student.midterm_score,
      final_score: student.final_score
    };

    this.http.put<any>(
      `${environment.apiUrl}/instructors/grades/student/${student.id}/course/${this.selectedCourse()!.id}`,
      payload,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (response) => {
        if (response.success) {
          student.isEditing = false;
          student.originalData = { ...student };
          this.snackBar.open('Đã lưu điểm', 'Đóng', { duration: 2000 });
        }
        this.saving.set(false);
      },
      error: (error) => {
        console.error('Error saving grade:', error);
        this.snackBar.open('Lỗi lưu điểm', 'Đóng', { duration: 3000 });
        this.saving.set(false);
      }
    });
  }

  cancelEdit(student: StudentGrade) {
    Object.assign(student, student.originalData);
    student.isEditing = false;
  }

  saveAllGrades() {
    const editedStudents = this.students().filter(s => s.isEditing);
    if (editedStudents.length === 0) return;

    if (!this.selectedCourse()) return;

    this.saving.set(true);
    const payload = {
      courseId: this.selectedCourse()!.id,
      grades: editedStudents.map(s => ({
        student_id: s.id,
        attendance_score: s.attendance_score,
        midterm_score: s.midterm_score,
        final_score: s.final_score
      }))
    };

    this.http.post<any>(
      `${environment.apiUrl}/instructors/grades/batch-update`,
      payload,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(`Đã lưu ${editedStudents.length} điểm`, 'Đóng', { duration: 2000 });
          this.loadStudents(this.selectedCourse()!.id);
        }
        this.saving.set(false);
      },
      error: (error) => {
        console.error('Error batch updating grades:', error);
        this.snackBar.open('Lỗi lưu điểm hàng loạt', 'Đóng', { duration: 3000 });
        this.saving.set(false);
      }
    });
  }

  hasEditedGrades(): boolean {
    return this.students().some(s => s.isEditing);
  }

  getEditedCount(): number {
    return this.students().filter(s => s.isEditing).length;
  }

  getStatusText(status: string | null): string {
    if (status === 'passed') return 'Đạt';
    if (status === 'failed') return 'Không đạt';
    return 'Chưa nhập';
  }
}
