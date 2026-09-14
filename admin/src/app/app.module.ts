import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AppComponent } from './app.component';
import { AdminAuthInterceptor } from './interceptors/auth.interceptor';
import { AdminGuard } from './guards/admin.guard';

// Pages
import { LoginPageComponent } from './pages/login/login.page';
import { DashboardPageComponent } from './pages/dashboard/dashboard.page';
import { ProductsPageComponent } from './pages/products/products.page';
import { VideosPageComponent } from './pages/videos/videos.page';
import { PartsPageComponent } from './pages/parts/parts.page';
import { UsersPageComponent } from './pages/users/users.page';
import { OrdersPageComponent } from './pages/orders/orders.page';
import { ChatPageComponent } from './pages/chat/chat.page';
import { SubscriptionPlansPageComponent } from './pages/subscription-plans/subscription-plans.page';
import { ReviewsPageComponent } from './pages/reviews/reviews.page';
import { CategoriesPageComponent } from './pages/categories/categories.page';

const routes: Routes = [
  { path: 'login', component: LoginPageComponent },
  { path: 'dashboard', component: DashboardPageComponent, canActivate: [AdminGuard] },
  { path: 'products', component: ProductsPageComponent, canActivate: [AdminGuard] },
  { path: 'videos', component: VideosPageComponent, canActivate: [AdminGuard] },
  { path: 'categories', component: CategoriesPageComponent, canActivate: [AdminGuard] },
  { path: 'parts', component: PartsPageComponent, canActivate: [AdminGuard] },
  { path: 'reviews', component: ReviewsPageComponent, canActivate: [AdminGuard] },
  { path: 'users', component: UsersPageComponent, canActivate: [AdminGuard] },
  { path: 'orders', component: OrdersPageComponent, canActivate: [AdminGuard] },
  { path: 'chat', component: ChatPageComponent, canActivate: [AdminGuard] },
  { path: 'subscription-plans', component: SubscriptionPlansPageComponent, canActivate: [AdminGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

@NgModule({
  declarations: [
    AppComponent, LoginPageComponent, DashboardPageComponent, ProductsPageComponent,
    VideosPageComponent, PartsPageComponent, UsersPageComponent,
    OrdersPageComponent, ChatPageComponent, SubscriptionPlansPageComponent,
    ReviewsPageComponent, CategoriesPageComponent
  ],
  imports: [BrowserModule, HttpClientModule, FormsModule, ReactiveFormsModule, CommonModule, RouterModule.forRoot(routes)],
  providers: [{ provide: HTTP_INTERCEPTORS, useClass: AdminAuthInterceptor, multi: true }],
  bootstrap: [AppComponent]
})
export class AppModule {}