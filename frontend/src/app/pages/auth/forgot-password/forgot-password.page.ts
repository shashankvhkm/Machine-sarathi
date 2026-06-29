import { Component } from '@angular/core';
import { ApiService } from '../../../services/api.service';
@Component({ selector: 'app-forgot-password', templateUrl: './forgot-password.page.html', styleUrls: ['./forgot-password.page.scss'] })
export class ForgotPasswordPage {
  email = ''; loading = false; error = ''; sent = false; devToken = '';
  constructor(private api: ApiService) {}
  submit() {
    if (!this.email) { this.error = 'Enter your email'; return; }
    this.loading = true; this.error = '';
    this.api.forgotPassword(this.email).subscribe({
      next: (res: any) => { this.loading = false; this.sent = true; this.devToken = res.data?.resetToken || ''; },
      error: (err) => { this.loading = false; this.error = err.error?.message || 'Error'; }
    });
  }
}
