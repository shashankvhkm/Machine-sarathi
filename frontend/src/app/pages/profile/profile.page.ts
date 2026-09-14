import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { VoiceWelcomeService } from '../../services/voice-welcome.service';
import { environment } from '../../../environments/environment';



@Component({ selector: 'app-profile', templateUrl: './profile.page.html', styleUrls: ['./profile.page.scss'] })
export class ProfilePage implements OnInit {
  user: any = null;
  apiBase = environment.uploadsUrl;
  themeMode$ = this.theme.mode$;
  voiceEnabled = true;

  constructor(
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
  goLanguage() {
    this.router.navigate(['/select-language']);
  }

  toggleTheme() { this.theme.toggle(); }

  toggleVoice(event: any) {
    this.voiceEnabled = event.detail.checked;
    this.voice.setEnabled(this.voiceEnabled);
  }

  async confirmLogout() {
    const a = await this.alert.create({
      header: 'Log Out', message: 'Are you sure?', cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Log Out', cssClass: 'danger', handler: () => this.auth.logout() }
      ]
    });
    a.present();
  }

  async editProfile() {
    const a = await this.alert.create({
      header: 'Edit Profile', cssClass: 'dark-alert',
      inputs: [
        { name: 'full_name', type: 'text', value: this.user?.full_name, placeholder: 'Full Name' },
        { name: 'phone', type: 'tel', value: this.user?.phone, placeholder: 'Phone' },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Save', handler: (data) => {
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