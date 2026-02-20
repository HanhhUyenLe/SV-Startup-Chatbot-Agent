import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface InstructorScheduleClass {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  room: string;
  building: string;
  start_time: string;
  end_time: string;
  status: string;
  capacity: string;
  semester: number;
  enrolled_count: number;
  max_students: number;
}

export interface InstructorDaySchedule {
  day: string;
  day_vi: string;
  classes: InstructorScheduleClass[];
}

export interface InstructorTodayClass {
  id: number;
  courseCode: string;
  courseName: string;
  startTime: string;
  endTime: string;
  room: string;
  building: string;
  status: string;
  enrolled_count: number;
  max_students: number;
}

export interface InstructorWeekInfo {
  week_number: number;
  week_offset: number;
  start_date: string;
  end_date: string;
  current_day: string;
  is_current_week: boolean;
}

export interface InstructorScheduleStatistics {
  total_classes: number;
  total_courses: number;
  active_days: number;
  total_credits: number;
  total_students: number;
}

export interface InstructorScheduleResponse {
  success: boolean;
  message: string;
  data: {
    schedule: InstructorDaySchedule[];
    today_classes: InstructorTodayClass[];
    week_info: InstructorWeekInfo;
    statistics: InstructorScheduleStatistics;
  };
}

@Injectable({
  providedIn: 'root'
})
export class InstructorScheduleService {
  private apiUrl = `${environment.apiUrl}/instructor/schedule`;

  constructor(private http: HttpClient) {}

  getSchedule(semester?: number, weekOffset?: number): Observable<InstructorScheduleResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (weekOffset !== undefined) params = params.set('week_offset', weekOffset.toString());

    return this.http.get<InstructorScheduleResponse>(this.apiUrl, { params });
  }
}
