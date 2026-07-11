import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, LoadingController } from '@ionic/angular';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({ selector: 'app-signup', templateUrl: './signup.page.html', styleUrls: ['./signup.page.scss'] })
export class SignupPage {
  fullName = ''; email = ''; password = '';
  showPass = false; loading = false; errorMsg = '';

  constructor(
    private api: ApiService, private auth: AuthService,
    private router: Router, private toast: ToastController,
    private loadingCtrl: LoadingController
  ) {}

  async register() {
    if (!this.fullName.trim() || !this.email.trim() || !this.password.trim()) {
      this.errorMsg = 'Please fill in all fields'; return;
    }
    if (this.password.length < 8) {
      this.errorMsg = 'Password must be at least 8 characters'; return;
    }
    this.loading = true; this.errorMsg = '';
    const loader = await this.loadingCtrl.create({ message: 'Creating account...', spinner: 'crescent' });
    await loader.present();

    this.api.register({ full_name: this.fullName, email: this.email, password: this.password }).subscribe({
      next: async (r: any) => {
        await loader.dismiss(); this.loading = false;
        this.router.navigate(['/verify-email'], { queryParams: { email: this.email } });
      },
      error: async (err) => {
        await loader.dismiss(); this.loading = false;
        this.errorMsg = err?.error?.message || 'Registration failed. Try again.';
      }
    });
  }
}