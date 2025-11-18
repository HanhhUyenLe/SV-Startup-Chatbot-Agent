import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface ScheduleEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  backgroundColor: string;
  extendedProps: {
    courseCode: string;
    credits: number;
    room: string;
    building: string;
    instructor: string;
    instructorTitle: string;
    status: string;
    notes?: string;
  };
}

export interface ScheduleResponse {
  success: boolean;
  message: string;
  data: {
    events: ScheduleEvent[];
    startDate: Date;
    endDate: Date;
    view: string;
    totalClasses: number;
  };
}

export interface TodaySchedule {
  success: boolean;
  message: string;
  data: {
    date: Date;
    classes: Array<{
      id: number;
      courseCode: string;
      courseName: string;
      startTime: string;
      endTime: string;
      room: string;
      building: string;
      instructor: string;
      status: string;
    }>;
    totalClasses: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private apiUrl = `${environment.apiUrl}/students/schedule`;

  constructor(private http: HttpClient) {}

  getSchedule(view: 'week' | 'month' | 'day' = 'week', startDate?: string, endDate?: string): Observable<ScheduleResponse> {
    let params = new HttpParams().set('view', view);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<ScheduleResponse>(this.apiUrl, { params });
  }

  getTodaySchedule(): Observable<TodaySchedule> {
    return this.http.get<TodaySchedule>(`${this.apiUrl}/today`);
  }

  getUpcomingSchedule(days: number = 7): Observable<any> {
    const params = new HttpParams().set('days', days.toString());
    return this.http.get(`${this.apiUrl}/upcoming`, { params });
  }

  exportSchedule(format: 'ical' | 'json' = 'json'): Observable<any> {
    const params = new HttpParams().set('format', format);
    if (format === 'ical') {
      return this.http.get(`${this.apiUrl}/export`, { 
        params, 
        responseType: 'blob' 
      });
    }
    return this.http.get(`${this.apiUrl}/export`, { params });
  }
}
