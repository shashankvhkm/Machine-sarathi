import { Component, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({ selector: 'app-verify-email', templateUrl: './verify-email.page.html', styleUrls: ['./verify-email.page.scss'] })
export class VerifyEmailPage {
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;
  email = ''; devCode = ''; code = ['','','','','',''];
  loading = false; error = ''; resendCooldown = 0;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as any || history.state;
    this.email = state?.email || this.route.snapshot.queryParams['email'] || '';
    this.devCode = state?.code || '';
  }

  onInput(e: any, i: number) {
    const val = e.target.value?.toString().slice(-1);
    this.code[i] = val;
    if (val && i < 5) {
      setTimeout(() => this.otpInputs.toArray()[i+1]?.nativeElement.focus(), 50);
    }
    if (i === 5 && val) this.verify();
  }

  onKeydown(e: KeyboardEvent, i: number) {
    if (e.key === 'Backspace' && !this.code[i] && i > 0) {
      setTimeout(() => this.otpInputs.toArray()[i-1]?.nativeElement.focus(), 50);
    }
  }

  verify() {
    const fullCode = this.code.join('');
    if (fullCode.length !== 6) { this.error = 'Enter all 6 digits'; return; }
    this.loading = true; this.error = '';
    this.api.verifyEmail({ email: this.email, code: fullCode }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.auth.setSession(res.data.token, res.data.user);
        this.router.navigate(['/app/home']);
      },
      error: (err) => { this.loading = false; this.error = err.error?.message || 'Invalid code'; }
    });
  }

  resend() {
    if (this.resendCooldown > 0) return;
    this.api.resendCode(this.email).subscribe({
      next: (res: any) => {
        this.devCode = res.data?.verificationCode || '';
        this.resendCooldown = 60;
        const interval = setInterval(() => { this.resendCooldown--; if (this.resendCooldown <= 0) clearInterval(interval); }, 1000);
      }
    });
  }

  goBack() { this.router.navigate(['/signup']); }
}
