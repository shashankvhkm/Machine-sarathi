import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'splash', pathMatch: 'full' },
  { path: 'splash', loadChildren: () => import('./pages/auth/splash/splash.module').then(m => m.SplashPageModule) },
  { path: 'login', loadChildren: () => import('./pages/auth/login/login.module').then(m => m.LoginPageModule) },
  { path: 'signup', loadChildren: () => import('./pages/auth/signup/signup.module').then(m => m.SignupPageModule) },
  { path: 'verify-email', loadChildren: () => import('./pages/auth/verify-email/verify-email.module').then(m => m.VerifyEmailPageModule) },
  { path: 'forgot-password', loadChildren: () => import('./pages/auth/forgot-password/forgot-password.module').then(m => m.ForgotPasswordPageModule) },
  {
    path: 'app',
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./pages/tabs/tabs.module').then(m => m.TabsPageModule) },
      { path: 'product/:id', loadChildren: () => import('./pages/product/product.module').then(m => m.ProductPageModule) },
      { path: 'parts/:productId', loadChildren: () => import('./pages/parts/parts.module').then(m => m.PartsPageModule) },
      { path: 'part/:id', loadChildren: () => import('./pages/part-detail/part-detail.module').then(m => m.PartDetailPageModule) },
      { path: 'cart', loadChildren: () => import('./pages/cart/cart.module').then(m => m.CartPageModule) },
      { path: 'orders', loadChildren: () => import('./pages/orders/orders.module').then(m => m.OrdersPageModule) },
      { path: 'chat', loadChildren: () => import('./pages/chat/chat.module').then(m => m.ChatPageModule) },
      { path: 'subscription', loadChildren: () => import('./pages/subscription/subscription.module').then(m => m.SubscriptionPageModule) },
      { path: 'addresses', loadChildren: () => import('./pages/addresses/addresses.module').then(m => m.AddressesPageModule) },
      { path: 'address-form', loadChildren: () => import('./pages/address-form/address-form.module').then(m => m.AddressFormPageModule) },
      { path: 'address-form/:id', loadChildren: () => import('./pages/address-form/address-form.module').then(m => m.AddressFormPageModule) },
    ]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}