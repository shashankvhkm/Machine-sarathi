import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({ selector: 'app-signup', templateUrl: './signup.page.html', styleUrls: ['./signup.page.scss'] })
export class SignupPage {
  form = { full_name: '', email: '', password: '', confirm_password: '' };
  showPw = false; showPw2 = false;
  agreedToTerms = false;
  loading = false; error = '';

  constructor(private api: ApiService, private router: Router) {}

  signup() {
    if (!this.form.full_name || !this.form.email || !this.form.password) { this.error = 'All fields required'; return; }
    if (this.form.password !== this.form.confirm_password) { this.error = 'Passwords do not match'; return; }
    if (!this.agreedToTerms) { this.error = 'Please accept terms & conditions'; return; }
    this.loading = true; this.error = '';
    this.api.register(this.form).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.router.navigate(['/verify-email'], { state: { email: this.form.email, code: res.data?.verificationCode } });
      },
      error: (err) => { this.loading = false; this.error = err.error?.message || 'Signup failed'; }
    });
  }
}
