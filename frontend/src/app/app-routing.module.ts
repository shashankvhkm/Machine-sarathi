import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
<<<<<<< HEAD
  { path: '', redirectTo: localStorage.getItem('app_language') ? 'splash' : 'select-language', pathMatch: 'full' },
  { path: 'select-language', loadChildren: () => import('./pages/language-select/language-select.module').then(m => m.LanguageSelectPageModule) },
  { path: 'splash', loadChildren: () => import('./pages/auth/splash/splash.module').then(m => m.SplashPageModule) },
=======
  { path: '', redirectTo: 'language-select', pathMatch: 'full' },
  { path: 'language-select', loadChildren: () => import('./pages/language-select/language-select.module').then(m => m.LanguageSelectPageModule) },
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
  { path: 'login', loadChildren: () => import('./pages/auth/login/login.module').then(m => m.LoginPageModule) },
  { path: 'signup', loadChildren: () => import('./pages/auth/signup/signup.module').then(m => m.SignupPageModule) },
  { path: 'verify-email', loadChildren: () => import('./pages/auth/verify-email/verify-email.module').then(m => m.VerifyEmailPageModule) },
  { path: 'forgot-password', loadChildren: () => import('./pages/auth/forgot-password/forgot-password.module').then(m => m.ForgotPasswordPageModule) },
  {
    path: 'app',
    canActivate: [AuthGuard],
    loadChildren: () => import('./pages/tabs/tabs.module').then(m => m.TabsPageModule)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}