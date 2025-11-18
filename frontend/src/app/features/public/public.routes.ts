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
        redirectTo: 'landing-page',
        pathMatch: 'full'
      },
      {
        path: 'landing-page',
        loadComponent: () =>
          import('./landing-page/landing-page.component').then((m) => m.LandingPageComponent),
        title: 'Trang chủ - NTT Student Support'
      },
      {
        path: 'programs',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./programs/program-list/program-list.component').then((m) => m.ProgramListComponent),
            title: 'Ngành học - NTT Student Support'
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./programs/program-detail/program-detail.component').then((m) => m.ProgramDetailComponent),
            title: 'Chi tiết ngành học - NTT Student Support'
          }
        ]
      },
      {
        path: 'admission',
        loadComponent: () =>
          import('./admission/admission.component').then((m) => m.AdmissionComponent),
        title: 'Tuyển sinh - NTT Student Support'
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./about/about.component').then((m) => m.AboutComponent),
        title: 'Giới thiệu - NTT Student Support'
      },
      {
        path: 'news',
        loadComponent: () =>
          import('./news/news.component').then((m) => m.NewsComponent),
        title: 'Tin tức & Sự kiện - NTT Student Support'
      },
      {
        path: 'features',
        loadComponent: () =>
          import('./features/features.component').then((m) => m.FeaturesComponent),
        title: 'Tính năng - NTT Student Support'
      },
      {
        path: 'student-portal',
        loadComponent: () =>
          import('./student-portal/student-portal.component').then((m) => m.StudentPortalComponent),
        title: 'Student Portal - NTT Student Support'
      },
      {
        path: 'resources',
        loadComponent: () =>
          import('./resources/resources.component').then((m) => m.ResourcesComponent),
        title: 'Tài nguyên học tập - NTT Student Support'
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

