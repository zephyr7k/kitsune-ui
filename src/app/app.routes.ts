import { Routes } from '@angular/router';
import { AuthCallbackPage } from './auth/auth-callback.page';
import { HomePage } from './home/home.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomePage },
  { path: 'auth/callback', component: AuthCallbackPage }
];
