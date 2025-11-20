import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface ScheduleClass {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  room: string;
  building: string;
  instructor: string;
  instructor_title?: string;
  start_time: string;
  end_time: string;
  status: string;
  capacity?: string;
  semester?: number;
}

export interface DaySchedule {
  day: string;
  day_vi: string;
  classes: ScheduleClass[];
}

export interface TodayClass {
  id: number;
  courseCode: string;
  courseName: string;
  startTime: string;
  endTime: string;
  room: string;
  building: string;
  instructor: string;
  status: string;
}

export interface WeekInfo {
  week_number: number;
  start_date: string;
  end_date: string;
  current_day: string;
}

export interface ScheduleStatistics {
  total_classes: number;
  active_days: number;
  total_credits: number;
}

export interface ScheduleResponse {
  success: boolean;
  message: string;
  data: {
    schedule: DaySchedule[];
    today_classes: TodayClass[];
    week_info: WeekInfo;
    statistics: ScheduleStatistics;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private apiUrl = `${environment.apiUrl}/student/schedule`;

  constructor(private http: HttpClient) {}

  getSchedule(semester?: number, week?: number): Observable<ScheduleResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (week) params = params.set('week', week.toString());

    return this.http.get<ScheduleResponse>(this.apiUrl, { params });
  }

  getTodaySchedule(): Observable<ScheduleResponse> {
    return this.http.get<ScheduleResponse>(this.apiUrl);
  }
}

