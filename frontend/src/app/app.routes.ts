import { Routes } from '@angular/router';
import { authGuard, adminGuard, instructorGuard } from './core/guards';

export const routes: Routes = [
  {
    path: 'style-guide',
    loadComponent: () => import('./shared/components/theme-playground/theme-playground').then(m => m.ThemePlaygroundComponent)
  },
  {
    path: '',
    loadChildren: () => import('./features/public/public.routes').then(m => m.publicRoutes)
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes)
  },
  {
    path: 'student',
    canActivate: [authGuard],
    loadChildren: () => import('./features/student/student.routes').then(m => m.STUDENT_ROUTES)
  },
  {
    path: 'instructor',
    canActivate: [instructorGuard],
    loadChildren: () => import('./features/instructor/instructor.routes').then(m => m.INSTRUCTOR_ROUTES)
  },
  {
    path: '**',
    redirectTo: '/'
  }
];
