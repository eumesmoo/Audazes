import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'auth/register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'guardavidas', canActivate: [authGuard], loadComponent: () => import('./features/guardavidas-panel/guardavidas-panel.component').then(m => m.GuardavidasPanelComponent) },
  { path: 'admin', canActivate: [authGuard], loadComponent: () => import('./features/admin-panel/admin-panel.component').then(m => m.AdminPanelComponent) },
  { path: 'clube', canActivate: [authGuard], loadComponent: () => import('./features/clube-panel/clube-panel.component').then(m => m.ClubePanelComponent) },
  { path: '', loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingPageComponent), pathMatch: 'full' },
  { path: '**', redirectTo: '' }
];
