import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';

interface GradeRow {
  id: number;
  student_code: string;
  name: string;
  attendance_score: number | null;
  process_score: number | null;
  midterm_score: number | null;
  final_score: number | null;
  total_score: number;
  rank: string;
  status: 'pass' | 'fail' | '';
}

@Component({
  selector: 'app-grade-entry',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatTableModule,
    MatSnackBarModule,
    MatChipsModule
  ],
  templateUrl: './grade-entry.component.html',
  styleUrls: ['./grade-entry.component.scss']
})
export class GradeEntryComponent {
  private fb = new FormBuilder();
  private snackBar = new MatSnackBar();

  filterForm = this.fb.group({
    course: ['CNTT101'],
    class: ['LHP01']
  });

  rows = signal<GradeRow[]>([
    { id: 1, student_code: 'SV001', name: 'Nguyễn Văn A', attendance_score: null, process_score: null, midterm_score: null, final_score: null, total_score: 0, rank: '', status: '' },
    { id: 2, student_code: 'SV002', name: 'Trần Thị B', attendance_score: null, process_score: null, midterm_score: null, final_score: null, total_score: 0, rank: '', status: '' },
    { id: 3, student_code: 'SV003', name: 'Lê Văn C', attendance_score: null, process_score: null, midterm_score: null, final_score: null, total_score: 0, rank: '', status: '' }
  ]);

  updateScore(row: GradeRow, field: keyof GradeRow, value: number | null): void {
    const v = value !== null ? Math.max(0, Math.min(10, value)) : null;
    this.rows.update(list => list.map(r => {
      if (r.id !== row.id) return r;
      const updated = { ...r, [field]: v } as GradeRow;
      return this.recalc(updated);
    }));
  }

  recalc(row: GradeRow): GradeRow {
    const a = row.attendance_score ?? 0;
    const p = row.process_score ?? 0;
    const m = row.midterm_score ?? 0;
    const f = row.final_score ?? 0;
    const total = +(a * 0.1 + p * 0.2 + m * 0.2 + f * 0.5).toFixed(2);
    const rank = total >= 8.5 ? 'Giỏi' : total >= 7 ? 'Khá' : total >= 5 ? 'Trung bình' : 'Rớt';
    const status = total >= 5 ? 'pass' : 'fail';
    return { ...row, total_score: total, rank, status };
  }

  save(): void {
    if (this.rows().some(r => r.attendance_score === null || r.process_score === null || r.midterm_score === null || r.final_score === null)) {
      this.snackBar.open('Vui lòng nhập đầy đủ điểm 0-10 cho tất cả sinh viên', 'Đóng', { duration: 3000 });
      return;
    }
    console.log('[grades] save', this.filterForm.value, this.rows());
    this.snackBar.open('Đã lưu điểm (mock)', 'Đóng', { duration: 3000 });
  }

  refresh(): void {
    this.rows.update(list => list.map(r => ({ ...r, attendance_score: null, process_score: null, midterm_score: null, final_score: null, total_score: 0, rank: '', status: '' })));
  }

  lock(): void {
    this.snackBar.open('Đã khóa điểm (mock)', 'Đóng', { duration: 3000 });
  }

  export(): void {
    this.snackBar.open('Xuất Excel (mock)', 'Đóng', { duration: 3000 });
  }
}

