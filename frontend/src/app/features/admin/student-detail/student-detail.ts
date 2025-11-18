import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

import { StudentService } from '../../../core/services/student.service';
import { MajorService } from '../../../core/services/major.service';
import { Student } from '../../../shared/models/student.model';
import { Major } from '../../../shared/models/major.model';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './student-detail.html',
  styleUrl: './student-detail.scss'
})
export class StudentDetail implements OnInit {
  student: Student | null = null;
  major: Major | null = null;
  isLoading = false; // Start as false to avoid initial change detection error
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private majorService: MajorService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const studentId = this.route.snapshot.paramMap.get('id');
    if (studentId) {
      // Set loading in next tick to avoid change detection error
      this.isLoading = true;
      this.cdr.detectChanges();
      
      this.loadStudent(+studentId);
    } else {
      this.error = 'Invalid student ID';
      this.cdr.detectChanges();
    }
  }

  loadStudent(id: number): void {
    this.isLoading = true;
    this.error = null;

    this.studentService.getStudentById(id).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.student = response.data;
          
          // Load major information if available
          if (this.student && this.student.major_id) {
            this.loadMajor(this.student.major_id);
          } else {
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        } else {
          this.error = 'Student not found';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        console.error('Error loading student:', err);
        this.error = err.error?.error?.message || 'Failed to load student information';
        this.isLoading = false;
        this.cdr.detectChanges();
        if (this.error) {
          this.toastr.error(this.error, 'Error');
        }
      }
    });
  }

  loadMajor(majorId: number): void {
    this.majorService.getMajorById(majorId).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.major = response.data;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading major:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  editStudent(): void {
    if (this.student) {
      this.router.navigate(['/admin/students/edit', this.student.id]);
    }
  }

  deleteStudent(): void {
    if (!this.student) return;

    const confirmed = confirm(
      `Are you sure you want to delete student "${this.student.user?.full_name}" (${this.student.student_code})?\n\nThis action cannot be undone.`
    );

    if (confirmed) {
      this.studentService.deleteStudent(this.student.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastr.success('Student deleted successfully', 'Success');
            this.router.navigate(['/admin/students']);
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error deleting student:', err);
          const errorMsg = err.error?.error?.message || 'Failed to delete student';
          this.toastr.error(errorMsg, 'Error');
          this.cdr.detectChanges();
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/students']);
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'active': 'primary',
      'inactive': 'warn',
      'graduated': 'accent',
      'suspended': 'warn'
    };
    return colors[status] || 'basic';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Active',
      'inactive': 'Inactive',
      'graduated': 'Graduated',
      'suspended': 'Suspended'
    };
    return labels[status] || status;
  }

  getGenderLabel(gender?: string): string {
    const labels: { [key: string]: string } = {
      'male': 'Male',
      'female': 'Female',
      'other': 'Other'
    };
    return gender ? (labels[gender] || gender) : 'Not specified';
  }

  getGPAColor(gpa?: number): string {
    if (!gpa) return '';
    if (gpa >= 3.2) return 'text-green-600';
    if (gpa >= 2.0) return 'text-yellow-600';
    return 'text-red-600';
  }

  formatDate(date?: Date | string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('vi-VN');
  }

  getPhotoUrl(photoUrl?: string): string {
    if (!photoUrl) {
      return 'assets/images/default-avatar.svg';
    }
    // If it's a relative path, prepend the backend URL
    if (photoUrl.startsWith('/uploads/')) {
      return `http://localhost:3000${photoUrl}`;
    }
    return photoUrl;
  }
}
