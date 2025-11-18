/**
 * ========================================
 * SCHOLARSHIP DETAIL & APPLY COMPONENT
 * View scholarship details and submit application
 * ========================================
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-scholarship-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  template: `
    <div class="detail-container">
      <button mat-button (click)="goBack()">
        <mat-icon>arrow_back</mat-icon>
        Quay lại
      </button>

      <div *ngIf="isLoading" class="loading">
        <mat-spinner></mat-spinner>
      </div>

      <mat-card *ngIf="scholarship && !isLoading" class="scholarship-detail">
        <h1>{{ scholarship.name }}</h1>
        
        <div class="amount">{{ formatCurrency(scholarship.amount) }}</div>
        
        <div class="section">
          <h3><mat-icon>description</mat-icon> Mô tả</h3>
          <p>{{ scholarship.description }}</p>
        </div>

        <div class="section" *ngIf="scholarship.eligibility">
          <h3><mat-icon>checklist</mat-icon> Điều kiện</h3>
          <p>{{ scholarship.eligibility }}</p>
        </div>

        <div class="section" *ngIf="scholarship.required_documents">
          <h3><mat-icon>folder</mat-icon> Hồ sơ yêu cầu</h3>
          <ul>
            <li *ngFor="let doc of parseDocuments(scholarship.required_documents)">{{ doc }}</li>
          </ul>
        </div>

        <!-- Application Form -->
        <mat-card class="apply-form" *ngIf="scholarship.can_register">
          <h2>Nộp đơn học bổng</h2>
          
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Thư động lực</mat-label>
            <textarea 
              matInput 
              [(ngModel)]="motivationLetter"
              rows="6"
              placeholder="Trình bày lý do bạn xứng đáng nhận học bổng này..."
            ></textarea>
          </mat-form-field>

          <button 
            mat-raised-button 
            color="primary" 
            (click)="submitApplication()"
            [disabled]="isSubmitting || !motivationLetter"
          >
            <mat-icon>send</mat-icon>
            {{ isSubmitting ? 'Đang gửi...' : 'Nộp đơn' }}
          </button>
        </mat-card>
      </mat-card>
    </div>
  `,
  styles: [`
    .detail-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }
    .loading {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .scholarship-detail {
      padding: 24px;
      h1 {
        color: #1976d2;
        margin-bottom: 16px;
      }
      .amount {
        font-size: 32px;
        font-weight: 600;
        color: #667eea;
        margin-bottom: 24px;
      }
      .section {
        margin-bottom: 24px;
        h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #333;
        }
      }
    }
    .apply-form {
      margin-top: 24px;
      padding: 20px;
      background: #f5f5f5;
      .full-width {
        width: 100%;
      }
      button {
        margin-top: 16px;
        mat-icon {
          margin-right: 8px;
        }
      }
    }
  `]
})
export class ScholarshipDetailComponent implements OnInit, OnDestroy {
  scholarship: any = null;
  isLoading = false;
  isSubmitting = false;
  motivationLetter = '';
  
  private destroy$ = new Subject<void>();
  private apiUrl = 'http://localhost:3000/api/students/scholarships';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadScholarship(parseInt(id));
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadScholarship(id: number): void {
    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/${id}`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.scholarship = response.data;
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Failed to load scholarship:', error);
          this.isLoading = false;
          this.snackBar.open('Không thể tải thông tin học bổng', 'Đóng', { duration: 3000 });
        }
      });
  }

  submitApplication(): void {
    if (!this.motivationLetter.trim()) {
      this.snackBar.open('Vui lòng nhập thư động lực', 'Đóng', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;
    this.http.post<any>(`${this.apiUrl}/${this.scholarship.id}/apply`, {
      motivation_letter: this.motivationLetter
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Nộp đơn thành công!', 'Đóng', { duration: 3000 });
          this.router.navigate(['/student/scholarships/my-applications']);
        }
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Failed to apply:', error);
        const message = error.error?.error?.message || 'Nộp đơn thất bại';
        this.snackBar.open(message, 'Đóng', { duration: 5000 });
        this.isSubmitting = false;
      }
    });
  }

  parseDocuments(docs: string): string[] {
    try {
      return JSON.parse(docs);
    } catch {
      return [];
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  goBack(): void {
    this.router.navigate(['/student/scholarships']);
  }
}
