import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/guards/auth.guard';
import { AuthLayoutComponent } from './layout/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

/**
 * ترتيب المسارات مهم هنا:
 * Angular يطابق أي مسار path: '' له children حتى لو لم يطابق أي ابن الرابط الفارغ "/".
 * لذلك يجب أن يأتي مسار التطبيق الرئيسي (الذي يحتوي الابن '' ← tasks) قبل مسار الضيوف،
 * وإلا فإن الرابط "/" يطابق قالب الضيوف أولاً ويدخل guestGuard في حلقة إعادة توجيه لا تنتهي.
 */
export const routes: Routes = [
  // ---------- صفحات التطبيق (تتطلب تسجيل الدخول) ----------
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tasks' },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/tasks-page/tasks-page.component').then((module) => module.TasksPageComponent),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories-page/categories-page.component').then(
            (module) => module.CategoriesPageComponent,
          ),
      },
      {
        path: 'favorites',
        loadComponent: () =>
          import('./features/favorites/favorites-page/favorites-page.component').then(
            (module) => module.FavoritesPageComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile-page/profile-page.component').then(
            (module) => module.ProfilePageComponent,
          ),
      },
    ],
  },

  // ---------- صفحات الضيوف (تسجيل الدخول وإنشاء الحساب) ----------
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then((module) => module.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then((module) => module.RegisterComponent),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
