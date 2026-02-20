import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TuitionService } from '@core/services/tuition.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-tuition-payment',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './tuition-payment.component.html',
  styleUrl: './tuition-payment.component.scss'
})
export class TuitionPaymentComponent implements OnInit, OnDestroy {
  isLoading = false;
  totalDue = 0;
  dueItems: any[] = [];
  paymentMethod: 'vnpay' | 'momo' | 'bank' = 'vnpay';
  lastUpdated: Date | null = null;
  isPaying = false;
  private destroy$ = new Subject<void>();

  constructor(private tuitionService: TuitionService) {}

  ngOnInit(): void {
    this.fetchData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchData(): void {
    this.isLoading = true;
    this.tuitionService.getTuition().pipe(takeUntil(this.destroy$)).subscribe({
      next: (resp) => {
        const semesters = resp?.data?.semesters || [];
        const items: any[] = [];
        semesters.forEach((sem: any) => {
          (sem.tuitions || []).forEach((t: any) => {
            if (t.remainingAmount > 0) {
              items.push({
                ...t,
                semester: sem.semester,
                academicYear: sem.academicYear,
                dueDate: sem.dueDate
              });
            }
          });
        });
        this.dueItems = items;
        this.totalDue = items.reduce((s, it) => s + (it.remainingAmount || 0), 0);
        this.lastUpdated = new Date();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Load tuition for payment failed:', err);
        this.isLoading = false;
      }
    });
  }

  payAll(): void {
    if (!this.dueItems.length) return;
    const amount = this.totalDue;
    const firstId = this.dueItems[0].id;
    this.payItem(firstId, amount);
  }

  payItem(id: number, amount: number): void {
    if (this.isPaying) return;
    this.isPaying = true;
    this.tuitionService.initiatePayment(id, amount, this.paymentMethod).subscribe({
      next: (resp) => {
        this.isPaying = false;
        const url = resp?.data?.paymentUrl;
        if (url) window.location.href = url;
      },
      error: (err) => {
        this.isPaying = false;
        console.error('Pay tuition failed:', err);
        alert('Không thể khởi tạo thanh toán. Vui lòng thử lại!');
      }
    });
  }

  selectMethod(method: 'vnpay' | 'momo' | 'bank'): void {
    this.paymentMethod = method;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  get hasDue(): boolean {
    return this.totalDue > 0 && this.dueItems.length > 0;
  }
}

