/**
 * Auth Feature Routes
 * Note: Self-registration disabled. Only admins can create accounts.
 */

import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login').then(m => m.Login)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password').then(m => m.ForgotPassword)
  },
  // Register disabled - accounts created by admin only
  // {
  //   path: 'register',
  //   loadComponent: () => import('./register/register').then(m => m.Register)
  // },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];
