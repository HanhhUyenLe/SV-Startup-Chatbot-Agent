import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PublicService } from '../../../core/services/public.service';
import { 
  ContactInfo as ContactInfoModel, 
  FAQ as FAQModel,
  ContactSubmission 
} from '../../../shared/models/public.model';
import { catchError, of } from 'rxjs';

// Local interfaces for UI
interface Office {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}

interface SocialLink {
  platform: string;
  icon: string;
  url: string;
  color: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatExpansionModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent implements OnInit {
  contactForm!: FormGroup;
  
  // Loading states
  isLoading = signal(true);
  isSubmitting = signal(false);
  submitSuccess = signal(false);
  error = signal<string | null>(null);

  // Data from API
  contactInfo = signal<ContactInfoModel | null>(null);
  faqs = signal<FAQModel[]>([]);

  contactTypes = [
    { value: 'admission', label: 'Tư vấn tuyển sinh' },
    { value: 'program', label: 'Thông tin chương trình học' },
    { value: 'scholarship', label: 'Học bổng' },
    { value: 'financial', label: 'Tài chính - Học phí' },
    { value: 'facilities', label: 'Cơ sở vật chất' },
    { value: 'other', label: 'Khác' }
  ];

  // Hardcoded offices (not in database yet)
  offices: Office[] = [
    {
      name: 'Phòng Tuyển sinh',
      address: 'Tầng 1, Khu A, 300A Nguyễn Tất Thành, Q.4',
      phone: '028 3940 1993',
      email: 'tuyensinh@ntt.edu.vn',
      hours: 'T2-T7: 7:30 - 17:00'
    },
    {
      name: 'Phòng Đào tạo',
      address: 'Tầng 2, Khu A, 300A Nguyễn Tất Thành, Q.4',
      phone: '028 3940 1995',
      email: 'daotao@ntt.edu.vn',
      hours: 'T2-T6: 7:30 - 16:30'
    },
    {
      name: 'Phòng CTSV',
      address: 'Tầng 1, Khu B, 300A Nguyễn Tất Thành, Q.4',
      phone: '028 3940 1996',
      email: 'ctsv@ntt.edu.vn',
      hours: 'T2-T6: 7:30 - 16:30'
    }
  ];

  socialLinks: SocialLink[] = [
    { platform: 'Facebook', icon: 'facebook', url: 'https://facebook.com/nttu', color: '#1877f2' },
    { platform: 'YouTube', icon: 'youtube', url: 'https://youtube.com/@nttu', color: '#ff0000' },
    { platform: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/school/nttu', color: '#0a66c2' },
    { platform: 'Instagram', icon: 'instagram', url: 'https://instagram.com/nttu', color: '#e4405f' }
  ];

  constructor(
    private fb: FormBuilder,
    private publicService: PublicService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  /**
   * Initialize contact form with validators
   */
  private initForm(): void {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      inquiry_type: ['', Validators.required],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  /**
   * Load contact info and FAQs from API
   */
  private loadData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    // Load contact info
    this.publicService.getContactInfoDetail().pipe(
      catchError(err => {
        console.error('Error loading contact info:', err);
        return of(null);
      })
    ).subscribe(info => {
      if (info) {
        this.contactInfo.set(info);
      }
    });

    // Load FAQs
    this.publicService.getFAQs().pipe(
      catchError(err => {
        console.error('Error loading FAQs:', err);
        this.error.set('Không thể tải câu hỏi thường gặp.');
        return of([]);
      })
    ).subscribe(faqs => {
      this.faqs.set(faqs);
      this.isLoading.set(false);
    });
  }

  /**
   * Submit contact form
   */
  onSubmit(): void {
    if (this.contactForm.valid) {
      this.isSubmitting.set(true);
      this.submitSuccess.set(false);
      
      const formData: ContactSubmission = this.contactForm.value;
      
      this.publicService.submitContact(formData).pipe(
        catchError(err => {
          console.error('Error submitting contact:', err);
          this.snackBar.open(
            'Gửi yêu cầu thất bại. Vui lòng thử lại sau.',
            'Đóng',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
          return of(null);
        })
      ).subscribe(response => {
        this.isSubmitting.set(false);
        
        if (response) {
          this.submitSuccess.set(true);
          this.contactForm.reset();
          
          this.snackBar.open(
            'Gửi yêu cầu thành công! Chúng tôi sẽ phản hồi trong vòng 24h.',
            'Đóng',
            { duration: 5000, panelClass: ['success-snackbar'] }
          );
          
          // Reset success message after 5 seconds
          setTimeout(() => {
            this.submitSuccess.set(false);
          }, 5000);
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.contactForm.controls).forEach(key => {
        this.contactForm.get(key)?.markAsTouched();
      });
      
      this.snackBar.open(
        'Vui lòng điền đầy đủ thông tin vào form.',
        'Đóng',
        { duration: 3000, panelClass: ['warning-snackbar'] }
      );
    }
  }

  openLink(link?: string): void {
    if (link) {
      window.open(link, '_blank');
    }
  }

  openMap(): void {
    window.open('https://maps.google.com/?q=300A+Nguyen+Tat+Thanh+Q4', '_blank');
  }
}