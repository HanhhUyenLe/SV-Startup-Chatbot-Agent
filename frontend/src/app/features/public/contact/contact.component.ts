import { Component, OnInit, signal, computed } from '@angular/core';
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
import { MatChipsModule } from '@angular/material/chips';
import { PublicService } from '../../../core/services/public.service';
import { 
  ContactInfo as ContactInfoModel, 
  FAQ as FAQModel,
  ContactSubmission 
} from '../../../shared/models/public.model';
import { catchError, forkJoin, of } from 'rxjs';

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
    MatSnackBarModule,
    MatChipsModule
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

  // Derived UI helpers
  contactHighlights = computed(() => {
    const info = this.contactInfo();
    if (!info) {
      return [];
    }

    return [
      {
        icon: 'location_on',
        label: 'Địa chỉ',
        value: info.address,
        action: () => this.openMap()
      },
      {
        icon: 'phone_in_talk',
        label: 'Hotline',
        value: info.phone,
        action: () => this.openLink(info.phone ? `tel:${info.phone}` : undefined)
      },
      {
        icon: 'alternate_email',
        label: 'Email',
        value: info.email,
        action: () => this.openLink(info.email ? `mailto:${info.email}` : undefined)
      },
      {
        icon: 'schedule',
        label: 'Giờ làm việc',
        value: info.working_hours
      }
    ].filter(item => !!item.value);
  });

  socialLinks = computed(() => {
    const info = this.contactInfo();
    if (!info) {
      return [];
    }

    return [
      {
        platform: 'Facebook',
        icon: 'facebook',
        color: '#1877f2',
        url: info.facebook_url
      },
      {
        platform: 'YouTube',
        icon: 'ondemand_video',
        color: '#ff0000',
        url: info.youtube_url
      },
      {
        platform: 'Website',
        icon: 'public',
        color: '#0a66c2',
        url: info.website
      }
    ].filter(link => !!link.url);
  });

  mapQuery = computed(() => {
    const info = this.contactInfo();
    // Địa chỉ chính xác của Trường Đại học Nguyễn Tất Thành
    const target = info?.address?.trim() || 'Trường Đại học Nguyễn Tất Thành, 300A Nguyễn Tất Thành, Phường 13, Quận 4, TP.HCM';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(target)}`;
  });

  contactTypes = [
    { value: 'admission', label: 'Tư vấn tuyển sinh' },
    { value: 'program', label: 'Thông tin chương trình học' },
    { value: 'scholarship', label: 'Học bổng' },
    { value: 'financial', label: 'Tài chính - Học phí' },
    { value: 'facilities', label: 'Cơ sở vật chất' },
    { value: 'other', label: 'Khác' }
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

    forkJoin({
      info: this.publicService.getContactInfoDetail().pipe(
        catchError(err => {
          console.error('Error loading contact info:', err);
          return of(null);
        })
      ),
      faqs: this.publicService.getFAQs().pipe(
        catchError(err => {
          console.error('Error loading FAQs:', err);
          this.error.set('Không thể tải câu hỏi thường gặp.');
          return of([]);
        })
      )
    }).subscribe(({ info, faqs }) => {
      if (!info && (!faqs || faqs.length === 0)) {
        this.error.set('Không thể tải dữ liệu liên hệ. Vui lòng thử lại sau.');
      } else {
        if (info) {
          this.contactInfo.set(info);
        }
        this.faqs.set(faqs || []);
      }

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

  retry(): void {
    this.loadData();
  }

  openLink(link?: string): void {
    if (link) {
      window.open(link, '_blank');
    }
  }

  openMap(): void {
    window.open(this.mapQuery(), '_blank');
  }

  openChatbot(): void {
    console.log('Open chatbot assistant');
  }
}