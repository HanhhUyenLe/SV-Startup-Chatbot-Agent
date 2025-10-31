import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h1>Liên hệ</h1>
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
export class ContactComponent {}
