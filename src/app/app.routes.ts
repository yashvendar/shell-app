import { Routes } from '@angular/router';

import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { NonAuthLayout } from './layouts/non-auth-layout/non-auth-layout';
import { HomePage } from './pages/home/home.page';
import { LoginPage } from './pages/login/login.page';
import { StubPage } from './pages/stub/stub.page';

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
      { path: 'home', component: HomePage },

      {
        path: 'reports',
        children: [
          { path: '', component: StubPage, data: { title: 'Reports' } },
          { path: 'sales', component: StubPage, data: { title: 'Reports / Sales' } },
          { path: 'inventory', component: StubPage, data: { title: 'Reports / Inventory' } }
        ]
      },
      {
        path: 'settings',
        children: [
          { path: '', component: StubPage, data: { title: 'Settings' } },
          { path: 'profile', component: StubPage, data: { title: 'Settings / Profile' } },
          { path: 'billing', component: StubPage, data: { title: 'Settings / Billing' } }
        ]
      }
    ]
  },
  { path: '**', redirectTo: 'home' }
];
