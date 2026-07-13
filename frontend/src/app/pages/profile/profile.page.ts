import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { VoiceWelcomeService } from '../../services/voice-welcome.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-profile', templateUrl: './profile.page.html', styleUrls: ['./profile.page.scss'] })
export class ProfilePage implements OnInit {
  user: any = null;
  apiBase = environment.uploadsUrl;
  themeMode$ = this.theme.mode$;
  voiceEnabled = true;

  constructor(
    public i18n: I18nService,
    private auth: AuthService, private api: ApiService,
    private alert: AlertController, private toast: ToastController,
    private theme: ThemeService, private voice: VoiceWelcomeService,
    private router: Router
  ) {}

  ngOnInit() {
    this.auth.user$.subscribe(u => this.user = u);
    this.api.getMe().subscribe({ next: (r: any) => { this.user = r.data; this.auth.updateUser(r.data); } });
    this.voiceEnabled = this.voice.isEnabled();
  }

  toggleTheme() { this.theme.toggle(); }

  toggleVoice(event: any) {
    this.voiceEnabled = event.detail.checked;
    this.voice.setEnabled(this.voiceEnabled);
  }

  openLanguage() {
    // Go to language select page from within the app (inside /app route)
    this.router.navigate(['/app/language-select']);
  }

  async confirmLogout() {
    const a = await this.alert.create({
      header: this.i18n.t('profile.logout'),
      message: 'Are you sure?', cssClass: 'dark-alert',
      buttons: [
        { text: this.i18n.t('btn.cancel'), role: 'cancel' },
        { text: this.i18n.t('profile.logout'), cssClass: 'danger', handler: () => this.auth.logout() }
      ]
    });
    a.present();
  }

  async editProfile() {
    const a = await this.alert.create({
      header: this.i18n.t('profile.edit'), cssClass: 'dark-alert',
      inputs: [
        { name: 'full_name', type: 'text', value: this.user?.full_name, placeholder: 'Full Name' },
        { name: 'phone', type: 'tel', value: this.user?.phone, placeholder: 'Phone' },
      ],
      buttons: [
        { text: this.i18n.t('btn.cancel'), role: 'cancel' },
        { text: this.i18n.t('btn.save'), handler: (data) => {
          const fd = new FormData();
          fd.append('full_name', data.full_name);
          fd.append('phone', data.phone);
          this.api.updateProfile(fd).subscribe({ next: (r: any) => { this.user = r.data; this.auth.updateUser(r.data); } });
        }}
      ]
    });
    a.present();
  }

  changePhoto() {}
}