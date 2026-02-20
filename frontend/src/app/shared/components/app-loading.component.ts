import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/**
 * App Loading Component
 * 
 * Hiển thị splash screen đẹp khi app đang load
 */
@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="loading-container">
      <div class="loading-content">
        <!-- Logo -->
        <div class="logo-container">
          <img 
            src="/assets/images/ntt-logo.svg" 
            alt="NTT Logo" 
            class="logo"
            (error)="$event.target.src='/assets/images/logo-placeholder.svg'">
        </div>

        <!-- Animated text -->
        <h1 class="app-title">
          <span class="letter">N</span>
          <span class="letter">T</span>
          <span class="letter">T</span>
          <span class="space"></span>
          <span class="letter">S</span>
          <span class="letter">t</span>
          <span class="letter">u</span>
          <span class="letter">d</span>
          <span class="letter">e</span>
          <span class="letter">n</span>
          <span class="letter">t</span>
        </h1>

        <p class="tagline">Hệ thống hỗ trợ sinh viên</p>

        <!-- Loading spinner -->
        <div class="spinner-container">
          <mat-spinner diameter="50" color="primary"></mat-spinner>
        </div>

        <!-- Loading text -->
        <p class="loading-text">Đang tải ứng dụng...</p>

        <!-- Progress dots -->
        <div class="dots">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>

      <!-- Background decoration -->
      <div class="bg-decoration">
        <div class="circle circle-1"></div>
        <div class="circle circle-2"></div>
        <div class="circle circle-3"></div>
      </div>
    </div>
  `,
  styles: [`
    .loading-container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      z-index: 9999;
      overflow: hidden;
    }

    .loading-content {
      position: relative;
      z-index: 2;
      text-align: center;
      animation: fadeIn 0.8s ease-out;
    }

    .logo-container {
      margin-bottom: 24px;
      animation: bounceIn 1s ease-out;
      
      .logo {
        width: 120px;
        height: 120px;
        object-fit: contain;
        filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.2));
        animation: float 3s ease-in-out infinite;
      }
    }

    .app-title {
      margin: 0 0 12px 0;
      font-size: 48px;
      font-weight: 700;
      color: white;
      text-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      
      .letter {
        display: inline-block;
        animation: wave 1.5s ease-in-out infinite;
        
        @for $i from 1 through 11 {
          &:nth-child(#{$i}) {
            animation-delay: #{$i * 0.1}s;
          }
        }
      }

      .space {
        display: inline-block;
        width: 12px;
      }
    }

    .tagline {
      margin: 0 0 32px 0;
      font-size: 18px;
      color: rgba(255, 255, 255, 0.9);
      font-weight: 300;
      animation: fadeInUp 1s ease-out 0.3s both;
    }

    .spinner-container {
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 0 auto 24px;
      animation: fadeInUp 1s ease-out 0.5s both;
    }

    .loading-text {
      margin: 0 0 16px 0;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.8);
      font-weight: 400;
      animation: fadeInUp 1s ease-out 0.7s both;
    }

    .dots {
      display: flex;
      gap: 8px;
      justify-content: center;
      animation: fadeInUp 1s ease-out 0.9s both;

      .dot {
        width: 8px;
        height: 8px;
        background: rgba(255, 255, 255, 0.8);
        border-radius: 50%;
        animation: pulse 1.4s ease-in-out infinite;

        &:nth-child(1) {
          animation-delay: 0s;
        }
        &:nth-child(2) {
          animation-delay: 0.2s;
        }
        &:nth-child(3) {
          animation-delay: 0.4s;
        }
      }
    }

    // Background decoration
    .bg-decoration {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      overflow: hidden;
      z-index: 1;

      .circle {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        animation: float-circle 20s infinite ease-in-out;

        &.circle-1 {
          width: 300px;
          height: 300px;
          top: -100px;
          left: -100px;
          animation-delay: 0s;
        }

        &.circle-2 {
          width: 200px;
          height: 200px;
          bottom: -50px;
          right: -50px;
          animation-delay: 5s;
        }

        &.circle-3 {
          width: 150px;
          height: 150px;
          top: 50%;
          right: 10%;
          animation-delay: 10s;
        }
      }
    }

    // Animations
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes bounceIn {
      0% {
        opacity: 0;
        transform: scale(0.3);
      }
      50% {
        opacity: 1;
        transform: scale(1.05);
      }
      70% {
        transform: scale(0.9);
      }
      100% {
        transform: scale(1);
      }
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0) rotate(0deg);
      }
      50% {
        transform: translateY(-20px) rotate(5deg);
      }
    }

    @keyframes wave {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.5);
        opacity: 0.5;
      }
    }

    @keyframes float-circle {
      0%, 100% {
        transform: translate(0, 0) scale(1);
      }
      33% {
        transform: translate(30px, -30px) scale(1.1);
      }
      66% {
        transform: translate(-30px, 30px) scale(0.9);
      }
    }

    // Responsive
    @media (max-width: 768px) {
      .app-title {
        font-size: 36px;
      }

      .logo-container .logo {
        width: 100px;
        height: 100px;
      }

      .tagline {
        font-size: 16px;
      }
    }
  `]
})
export class AppLoadingComponent {}
