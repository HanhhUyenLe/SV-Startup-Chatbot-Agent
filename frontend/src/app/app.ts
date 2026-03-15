import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingSpinner } from './shared/components/loading-spinner/loading-spinner';
import { AppLoadingComponent } from './shared/components/app-loading.component';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { catchError, of } from 'rxjs';
import { timeout } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoadingSpinner, AppLoadingComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private authService = inject(AuthService);
  private themeService = inject(ThemeService);
  protected readonly title = signal('NTT Student Support');
  
  // App loading state
  protected appLoading = signal(true);

  /**
   * Initialize app - refresh user data if token exists
   */
  ngOnInit(): void {
    this.themeService.initialize();
    // Simulate app initialization (kiểm tra config, load assets, etc.)
    setTimeout(() => {
      this.initializeApp();
    }, 1500); // Hiển thị splash screen ít nhất 1.5s
  }

  /**
   * Initialize app với authentication check
   */
  private initializeApp(): void {
    // Tự động load thông tin user từ API nếu đã có token
    if (this.authService.isAuthenticated()) {
      this.authService.fetchCurrentUser().pipe(
        timeout(7000),
        catchError((error: any) => {
          console.warn('⚠️ Failed to refresh user data or timeout:', error?.message || error);
          return of(null);
        })
      ).subscribe(() => {
        this.appLoading.set(false);
      });
    } else {
      // Không có token, bỏ qua authentication
      this.appLoading.set(false);
    }
  }
}
