import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PublicService } from '../../../../core/services/public.service';
import { ProgramDetail } from '../../../../shared/models/major.model';
import { Nl2brPipe } from '../../../../shared/pipes/nl2br.pipe';

@Component({
  selector: 'app-program-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatTableModule,
    MatProgressSpinnerModule,
    Nl2brPipe
  ],
  templateUrl: './program-detail.component.html',
  styleUrls: ['./program-detail.component.scss']
})
export class ProgramDetailComponent implements OnInit {
  majorId: number = 0;
  program: ProgramDetail | null = null;
  isLoading: boolean = true;
  notFound: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private publicService: PublicService
  ) {}

  ngOnInit(): void {
    // Get major_id from route params
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (idParam) {
      this.majorId = parseInt(idParam, 10);
      
      if (isNaN(this.majorId)) {
        console.error('Invalid major ID:', idParam);
        this.notFound = true;
        this.isLoading = false;
        return;
      }
      
      this.loadProgramData(this.majorId);
    } else {
      console.error('No major ID provided');
      this.notFound = true;
      this.isLoading = false;
    }
  }

  private loadProgramData(id: number): void {
    this.isLoading = true;
    this.notFound = false;
    
    console.log(`Loading program detail for major_id: ${id}`);
    
    this.publicService.getProgramDetail(id).subscribe({
      next: (program) => {
        console.log('Program detail loaded:', program);
        this.program = program;
        this.isLoading = false;
        this.notFound = false;
      },
      error: (error) => {
        console.error('Error loading program detail:', error);
        this.isLoading = false;
        this.notFound = true;
        this.errorMessage = error.error?.message || 'Không tìm thấy thông tin chi tiết ngành học';
        
        // Optionally redirect after delay
        setTimeout(() => {
          this.router.navigate(['/programs']);
        }, 3000);
      }
    });
  }

  downloadCurriculum(): void {
    console.log('Downloading curriculum...');
    // TODO: Implement curriculum download functionality
  }

  registerNow(): void {
    this.router.navigate(['/admission']);
  }

  openChatbot(): void {
    console.log('Opening chatbot for program consultation...');
    // TODO: Integrate with actual chatbot widget
  }
}
