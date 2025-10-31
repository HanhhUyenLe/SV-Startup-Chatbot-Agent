import { Routes } from '@angular/router';

export const publicRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./public-layout/public-layout.component').then(
        (m) => m.PublicLayoutComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'home',
        loadComponent: () =>
          import('./home/home.component').then((m) => m.HomeComponent),
        title: 'Trang chủ - NTT Student Support'
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./about/about.component').then((m) => m.AboutComponent),
        title: 'Giới thiệu - NTT Student Support'
      },
      {
        path: 'features',
        loadComponent: () =>
          import('./features/features.component').then((m) => m.FeaturesComponent),
        title: 'Tính năng - NTT Student Support'
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./contact/contact.component').then((m) => m.ContactComponent),
        title: 'Liên hệ - NTT Student Support'
      }
    ]
  }
];

