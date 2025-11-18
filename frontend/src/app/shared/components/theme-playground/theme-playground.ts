import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { ThemeService } from '@core/services/theme.service';

type ScheduleRow = {
  course: string;
  status: string;
  credits: number;
};

@Component({
  selector: 'app-theme-playground',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './theme-playground.html',
  styleUrl: './theme-playground.scss'
})
export class ThemePlaygroundComponent {
  private readonly themeService = inject(ThemeService);

  protected readonly currentTheme = this.themeService.theme;
  protected readonly tableColumns: (keyof ScheduleRow)[] = ['course', 'status', 'credits'];
  protected readonly tableData: ScheduleRow[] = [
    { course: 'Lập trình Web', status: 'Đang học', credits: 3 },
    { course: 'Phân tích dữ liệu', status: 'Hoàn thành', credits: 2 },
    { course: 'Kỹ năng mềm', status: 'Sắp học', credits: 1 }
  ];

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
