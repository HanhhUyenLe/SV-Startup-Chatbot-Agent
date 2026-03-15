import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface TuitionItem {
  id: number;
  feeType: string;
  description: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: Date;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'overdue';
  isOverdue: boolean;
  payments: PaymentRecord[];
}

export interface PaymentRecord {
  id: number;
  amount: number;
  paymentDate: Date;
  paymentMethod: string;
  transactionId: string;
  status: string;
  receiptUrl?: string;
}

export interface SemesterTuition {
  academicYear: string;
  semester: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: Date;
  status: string;
  tuitions: TuitionItem[];
}

@Injectable({
  providedIn: 'root'
})
export class TuitionService {
  private apiUrl = `${environment.apiUrl}/students/tuition`;

  constructor(private http: HttpClient) {}

  getTuition(semester?: number, year?: string, status?: string): Observable<any> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);
    if (status) params = params.set('status', status);

    return this.http.get(`${this.apiUrl}`, { params });
  }

  getPaymentHistory(semester?: number, year?: string, limit: number = 50, offset: number = 0): Observable<any> {
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());
    
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);

    return this.http.get(`${this.apiUrl}/payments`, { params });
  }

  getDebt(): Observable<any> {
    return this.http.get(`${this.apiUrl}/debt`);
  }

  getTuitionBySemester(semester: number, year: string): Observable<any> {
    const params = new HttpParams().set('year', year);
    return this.http.get(`${this.apiUrl}/semester/${semester}`, { params });
  }

  initiatePayment(tuitionId: number, amount: number, paymentMethod: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/payment/initiate`, {
      tuitionId,
      amount,
      paymentMethod
    });
  }
}
