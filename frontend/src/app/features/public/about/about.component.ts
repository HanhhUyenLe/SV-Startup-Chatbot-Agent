import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h1>Giới thiệu</h1>
      <p>Coming soon...</p>
    </div>
  `,
  styles: [`
    .page-container {
      padding: 48px 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
  `]
})
export class AboutComponent {}
