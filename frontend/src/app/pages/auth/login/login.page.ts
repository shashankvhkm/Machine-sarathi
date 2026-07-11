import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, LoadingController } from '@ionic/angular';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { VoiceWelcomeService } from '../../../services/voice-welcome.service';

@Component({ selector: 'app-login', templateUrl: './login.page.html', styleUrls: ['./login.page.scss'] })
export class LoginPage implements OnInit {
  email = ''; password = ''; remember = false; loading = false; errorMsg = '';
  showPass = false;

  constructor(
    private api: ApiService, private auth: AuthService,
    private router: Router, private toast: ToastController,
    private loadingCtrl: LoadingController,
    private voice: VoiceWelcomeService
  ) {}

  ngOnInit() {}

  async login() {
    if (!this.email.trim() || !this.password.trim()) {
      this.errorMsg = 'Please enter your email and password'; return;
    }
    this.loading = true; this.errorMsg = '';
    const loader = await this.loadingCtrl.create({ message: 'Signing in...', spinner: 'crescent' });
    await loader.present();

    this.api.login({ email: this.email, password: this.password }).subscribe({
      next: async (r: any) => {
        await loader.dismiss();
        this.loading = false;
        this.auth.setSession(r.data.token, r.data.user);
        this.voice.speak(); // 🗣️ Hindi welcome — only fires on successful login
        this.router.navigate(['/app/home'], { replaceUrl: true });
      },
      error: async (err) => {
        await loader.dismiss();
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }

  goForgot() { this.router.navigate(['/forgot-password']); }
  goSignup() { this.router.navigate(['/signup']); }
}