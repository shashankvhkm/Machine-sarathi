import { Component } from '@angular/core';
import { AdminAuthService } from '../../services/admin-auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <div class="login-logo">⚙️</div>
        <h1>Machine Sarathi</h1>
        <p>Admin Panel Login</p>

        <ng-container *ngIf="!otpStep">
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="email" placeholder="admin&#64;machinesarathi.com">
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" placeholder="••••••••" (keydown.enter)="login()">
          </div>
          <div class="error" *ngIf="error">{{ error }}</div>
          <button class="login-btn" (click)="login()" [disabled]="loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
         
        </ng-container>

        <ng-container *ngIf="otpStep">
          <p class="hint" style="margin-bottom:16px;">Enter the code sent to {{ email }}</p>
          <div class="form-group">
            <label>OTP Code</label>
            <input type="text" [(ngModel)]="otpCode" maxlength="6" placeholder="6-digit code" (keydown.enter)="verifyOtp()">
          </div>
          <div class="error" *ngIf="error">{{ error }}</div>
          <button class="login-btn" (click)="verifyOtp()" [disabled]="loading">
            {{ loading ? 'Verifying...' : 'Verify' }}
          </button>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0A0A0A; }
    .login-card { background: #111; border: 1px solid #1E1E1E; border-radius: 16px; padding: 40px; width: 380px; text-align: center;
      .login-logo { font-size: 48px; margin-bottom: 12px; }
      h1 { font-size: 22px; font-weight: 800; margin: 0 0 6px; background: linear-gradient(135deg,#2196F3,#00BCD4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      p { color: #9E9E9E; font-size: 14px; margin: 0 0 28px; }
      .form-group { text-align: left; margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; font-weight: 500; } input { width: 100%; padding: 12px 14px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; &:focus { border-color: #2196F3; } } }
      .error { background: rgba(244,67,54,0.1); border: 1px solid rgba(244,67,54,0.3); border-radius: 8px; padding: 10px; color: #F44336; font-size: 13px; margin-bottom: 16px; }
      .login-btn { width: 100%; padding: 14px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 10px; color: white; font-size: 15px; font-weight: 700; cursor: pointer; &:disabled { opacity: 0.6; cursor: not-allowed; } }
      .hint { color: #444; font-size: 12px; margin-top: 16px; }
    }
  `]
})
export class LoginPageComponent {
  email = ''; password = ''; loading = false; error = '';
  
  otpStep = false; otpCode = '';

  constructor(private auth: AdminAuthService) {}

  login() {
    this.loading = true; this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (r: any) => {
        this.loading = false;
        if (r.data.otpRequired) { this.otpStep = true; return; }
        try { this.auth.setSession(r.data.token, r.data.user); } catch (e: any) { this.error = e.message; }
      },
      error: (err) => { this.loading = false; this.error = err.error?.message || 'Login failed'; }
    });
  }

  verifyOtp() {
    this.loading = true; this.error = '';
    this.auth.verifyOtp(this.email, this.otpCode).subscribe({
      next: (r: any) => {
        this.loading = false;
        try { this.auth.setSession(r.data.token, r.data.user); } catch (e: any) { this.error = e.message; }
      },
      error: (err) => { this.loading = false; this.error = err.error?.message || 'Invalid code'; }
    });
  }
}