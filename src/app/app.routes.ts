import { Routes } from '@angular/router';

import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { NonAuthLayout } from './layouts/non-auth-layout/non-auth-layout';
import { HomePage } from './pages/home/home.page';
import { LoginPage } from './pages/login/login.page';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayout,
    children: [{ path: '', component: LoginPage }]
  },
  {
    path: '',
    component: NonAuthLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', component: HomePage }
    ]
  },
  { path: '**', redirectTo: 'home' }
];
