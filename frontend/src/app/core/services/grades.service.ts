import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface GradeRecord {
  courseId: number;
  courseCode: string;
  courseName: string;
  credits: number;
  courseType: string;
  midtermScore: number;
  finalScore: number;
  overallScore: number;
  letterGrade: string;
  gradePoint: number;
  status: string;
  examDate?: Date;
}

export interface SemesterGrades {
  academicYear: string;
  semester: number;
  courses: GradeRecord[];
  totalCredits: number;
  earnedCredits: number;
  gpa: number;
}

export interface GPAHistoryItem {
  label: string;
  academicYear: string;
  semester: number;
  semesterGPA: number;
  cumulativeGPA: number;
  coursesCompleted: number;
  creditsEarned: number;
}

@Injectable({
  providedIn: 'root'
})
export class GradesService {
  private apiUrl = `${environment.apiUrl}/students/grades`;

  constructor(private http: HttpClient) {}

  getGrades(semester?: number, year?: string, courseId?: number): Observable<any> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);
    if (courseId) params = params.set('courseId', courseId.toString());

    return this.http.get(`${this.apiUrl}`, { params });
  }

  getGPAHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/gpa-history`);
  }

  getGradesBySemester(semester: number, year: string): Observable<any> {
    const params = new HttpParams().set('year', year);
    return this.http.get(`${this.apiUrl}/semester/${semester}`, { params });
  }

  getStatistics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistics`);
  }
}
