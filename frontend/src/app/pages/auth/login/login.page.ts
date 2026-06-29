import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, LoadingController } from '@ionic/angular';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({ selector: 'app-login', templateUrl: './login.page.html', styleUrls: ['./login.page.scss'] })
export class LoginPage {
  form = { email: '', password: '' };
  showPassword = false;
  rememberMe = false;
  loading = false;
  error = '';

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private toast: ToastController
  ) {}

  async login() {
    if (!this.form.email || !this.form.password) {
      this.error = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.error = '';
    this.api.login(this.form).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.auth.setSession(res.data.token, res.data.user);
        this.router.navigate(['/app/home']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Login failed';
      }
    });
  }

  googleLogin() {
    // Implement Google OAuth in production
    this.showToast('Google login coming soon!', 'warning');
  }

  async showToast(msg: string, color = 'primary') {
    const t = await this.toast.create({ message: msg, duration: 2000, color, position: 'top' });
    t.present();
  }
}
