import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { TuitionService } from '@core/services/tuition.service';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-tuition',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    RouterModule
  ],
  templateUrl: './tuition.component.html',
  styleUrl: './tuition.component.scss'
})
export class TuitionComponent implements OnInit {
  isLoading = false;
  debt: any = null;
  semesters: any[] = [];
  payments: any[] = [];
  displayedColumns = ['date', 'amount', 'method', 'transactionId', 'status', 'actions'];

  constructor(private tuitionService: TuitionService, private router: Router) {}

  ngOnInit(): void {
    this.loadDebt();
    this.loadTuition();
    this.loadPaymentHistory();
  }

  loadDebt(): void {
    this.tuitionService.getDebt().subscribe({
      next: (response) => {
        if (response.success) {
          this.debt = response.data;
        }
      },
      error: (error) => console.error('Lỗi khi tải công nợ:', error)
    });
  }

  loadTuition(): void {
    this.isLoading = true;
    this.tuitionService.getTuition().subscribe({
      next: (response) => {
        if (response.success) {
          this.semesters = response.data.semesters;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi khi tải học phí:', error);
        this.isLoading = false;
      }
    });
  }

  loadPaymentHistory(): void {
    this.tuitionService.getPaymentHistory().subscribe({
      next: (response) => {
        if (response.success) {
          this.payments = response.data.payments;
        }
      },
      error: (error) => console.error('Lỗi khi tải lịch sử:', error)
    });
  }

  initiatePayment(tuitionId: number, amount: number): void {
    this.tuitionService.initiatePayment(tuitionId, amount, 'vnpay').subscribe({
      next: (response) => {
        if (response.success && response.data.paymentUrl) {
          window.location.href = response.data.paymentUrl;
        }
      },
      error: (error) => {
        console.error('Lỗi khi thanh toán:', error);
        alert('Không thể khởi tạo thanh toán. Vui lòng thử lại!');
      }
    });
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'paid': return 'primary';
      case 'partial': return 'accent';
      case 'overdue': return 'warn';
      default: return '';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  goPay(): void {
    this.router.navigate(['/student/tuition/pay']);
  }
}
