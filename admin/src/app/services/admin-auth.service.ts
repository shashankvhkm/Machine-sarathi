import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private base = environment.apiUrl;
  isLoggedIn$ = new BehaviorSubject<boolean>(!!localStorage.getItem('admin_token'));

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) { return this.http.post(`${this.base}/auth/login`, { email, password }); }

  setSession(token: string, user: any) {
    if (user.role !== 'admin') throw new Error('Not an admin account');
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(user));
    this.isLoggedIn$.next(true);
    this.router.navigate(['/dashboard']);
  }

  getToken() { return localStorage.getItem('admin_token'); }
  getUser() { const u = localStorage.getItem('admin_user'); return u ? JSON.parse(u) : null; }

  logout() {
    localStorage.removeItem('admin_token'); localStorage.removeItem('admin_user');
    this.isLoggedIn$.next(false); this.router.navigate(['/login']);
  }
  verifyOtp(email: string, code: string) {
  return this.http.post(`${this.base}/auth/verify-login-otp`, { email, code });
}
registerAdmin(full_name: string, email: string, password: string, secretKey: string) {
  return this.http.post(`${this.base}/auth/register-admin`, { full_name, email, password, secretKey });
}
verifyEmail(email: string, code: string) {
  return this.http.post(`${this.base}/auth/verify-email`, { email, code });
}
forgotPassword(email: string) {
  return this.http.post(`${this.base}/auth/forgot-password`, { email });
}
resetPassword(email: string, code: string, password: string) {
  return this.http.post(`${this.base}/auth/reset-password`, { email, code, password });
}
}
