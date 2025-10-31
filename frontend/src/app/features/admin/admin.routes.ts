/**
 * Admin Feature Routes
 * All routes use AdminLayout component as shell
 */

import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'students',
        loadComponent: () => import('./student-list/student-list').then(m => m.StudentList)
      },
      {
        path: 'students/new',
        loadComponent: () => import('./student-form/student-form').then(m => m.StudentForm)
      },
      {
        path: 'students/:id/edit',
        loadComponent: () => import('./student-form/student-form').then(m => m.StudentForm)
      },
      {
        path: 'students/import',
        loadComponent: () => import('./excel-import/excel-import').then(m => m.ExcelImport)
      },
      {
        path: 'students/:id/photo',
        loadComponent: () => import('./photo-upload/photo-upload').then(m => m.PhotoUpload)
      },
      {
        path: 'students/:id',
        loadComponent: () => import('./student-detail/student-detail').then(m => m.StudentDetail)
      },
      {
        path: 'news',
        loadComponent: () => import('./news-management/news-management.component').then(m => m.NewsManagementComponent)
      },
      {
        path: 'majors',
        loadComponent: () => import('./major-management/major-management.component').then(m => m.MajorManagementComponent)
      }
      // TODO: Add these routes after creating components:
      // {
      //   path: 'import',
      //   loadComponent: () => import('./import/excel-import/excel-import').then(m => m.ExcelImport)
      // },
      // {
      //   path: 'analytics',
      //   loadComponent: () => import('./analytics/analytics').then(m => m.Analytics)
      // },
      // {
      //   path: 'news',
      //   loadComponent: () => import('./news/news-list/news-list').then(m => m.NewsList)
      // },
      // {
      //   path: 'majors',
      //   loadComponent: () => import('./majors/major-list/major-list').then(m => m.MajorList)
      // },
      // {
      //   path: 'settings',
      //   loadComponent: () => import('./settings/settings').then(m => m.Settings)
      // },
      // {
      //   path: 'profile',
      //   loadComponent: () => import('./profile/profile').then(m => m.Profile)
      // }
    ]
  }
];
