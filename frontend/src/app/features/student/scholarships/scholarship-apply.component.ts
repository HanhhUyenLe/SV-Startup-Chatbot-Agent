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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-scholarship-apply',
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
    MatChipsModule,
    MatCheckboxModule
  ],
  templateUrl: './scholarship-apply.component.html',
  styleUrls: ['./scholarship-apply.component.scss']
})
export class ScholarshipApplyComponent implements OnInit, OnDestroy {
  scholarship: any = null;
  isLoading = false;
  isSubmitting = false;
  motivationLetter = '';
  requiredDocs: string[] = [];
  providedDocs: Record<string, boolean> = {};
  attachments: { name: string; content: string; type: string }[] = [];

  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/students/scholarships`;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadScholarship(parseInt(id, 10));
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
            const data = response.data;
            this.scholarship = {
              ...data,
              can_apply: data?.can_apply ?? this.computeCanApplyFallback(data)
            };
            this.requiredDocs = this.parseDocuments(this.scholarship?.required_documents);
            this.providedDocs = this.requiredDocs.reduce((acc, name) => ({ ...acc, [name]: false }), {});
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

  private computeCanApplyFallback(s: any): boolean {
    if (!s) return false;
    const statusOk = s.status === 'open';
    const full = s.max_recipients && s.current_recipients >= s.max_recipients;
    const endDate = s.end_date ? new Date(s.end_date) : null;
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const notExpired = endDate ? endDate >= todayStart : true;
    return statusOk && !full && notExpired;
  }

  submitApplication(): void {
    if (!this.motivationLetter.trim()) {
      this.snackBar.open('Vui lòng nhập thư động lực', 'Đóng', { duration: 3000 });
      return;
    }

    const docsMissing = this.requiredDocs.filter((d) => !this.providedDocs[d]);
    if (docsMissing.length) {
      this.snackBar.open('Vui lòng xác nhận đủ hồ sơ yêu cầu', 'Đóng', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;
    const docs = this.requiredDocs.map((name) => ({ name }));
    const files = this.attachments.map((f) => ({
      name: f.name,
      content: f.content,
      type: f.type
    }));
    const payload: any = {
      motivation_letter: this.motivationLetter,
      documents: [...docs, ...files]
    };

    this.http.post<any>(`${this.apiUrl}/${this.scholarship.id}/apply`, payload)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Nộp đơn thành công!', 'Đóng', { duration: 3000 });
          this.router.navigate(['/student/scholarships/applications']);
        }
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Failed to apply:', error);
        const errObj = error.error?.error || {};
        const code = errObj.code;
        const details = errObj.details;

        const codeMessages: Record<string, string> = {
          ALREADY_APPLIED: 'Bạn đã nộp đơn này. Nếu đã bị từ chối/đã rút, hãy nộp lại sau khi trạng thái cho phép.',
          GPA_NOT_ENOUGH: 'GPA không đủ yêu cầu.',
          YEAR_NOT_ELIGIBLE: 'Khóa/năm học không phù hợp học bổng.',
          DISCIPLINE_BLOCK: 'Tài khoản đang bị đình chỉ, không thể nộp học bổng.',
          MAJOR_NOT_ELIGIBLE: 'Ngành học không nằm trong phạm vi học bổng.',
          MISSING_DOCUMENTS: 'Thiếu hồ sơ bắt buộc.',
          SCHOLARSHIP_FULL: 'Học bổng đã đủ suất.',
          DEADLINE_PASSED: 'Đã hết hạn nộp đơn.',
          SCHOLARSHIP_CLOSED: 'Học bổng chưa mở hoặc đã đóng nộp đơn.'
        };

        let message = code && codeMessages[code] ? codeMessages[code] : errObj.message;

        if (!message) {
          message = 'Nộp đơn thất bại. Vui lòng kiểm tra lại hồ sơ đính kèm hoặc điều kiện.';
        }

        if (code === 'MISSING_DOCUMENTS' && Array.isArray(details) && details.length) {
          message = `${message}: ${details.join(', ')}`;
        }

        this.snackBar.open(message, 'Đóng', { duration: 6000 });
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

  parsedEligibility(): string[] {
    if (!this.scholarship?.eligibility) return [];
    try {
      const data = JSON.parse(this.scholarship.eligibility);
      if (Array.isArray(data)) return data;
      if (typeof data === 'object') {
        return Object.entries(data).map(([k, v]) => `${k}: ${v}`);
      }
      return [];
    } catch {
      return [];
    }
  }

  private getRequiredDocs(): string[] {
    return this.parseDocuments(this.scholarship?.required_documents);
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

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    if (!/\.xlsx$|\.xls$/i.test(file.name)) {
      this.snackBar.open('Vui lòng chọn file Excel (.xls, .xlsx)', 'Đóng', { duration: 3000 });
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.attachments = [
        ...this.attachments.filter(a => a.name !== file.name),
        { name: file.name, content: result.split(',')[1] || result, type: file.type || 'application/vnd.ms-excel' }
      ];
      this.snackBar.open('Đã đính kèm file ' + file.name, 'Đóng', { duration: 2000 });
    };
    reader.onerror = () => {
      this.snackBar.open('Không thể đọc file', 'Đóng', { duration: 3000 });
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  removeAttachment(name: string): void {
    this.attachments = this.attachments.filter(a => a.name !== name);
  }
}












