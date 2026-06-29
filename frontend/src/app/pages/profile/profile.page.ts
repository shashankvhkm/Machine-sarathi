import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-profile', templateUrl: './profile.page.html', styleUrls: ['./profile.page.scss'] })
export class ProfilePage implements OnInit {
  user: any = null;
  subscription: any = null;
  apiBase = environment.uploadsUrl;
  themeMode$ = this.theme.mode$;

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private alert: AlertController,
    private toast: ToastController,
    private theme: ThemeService
  ) {}

  ngOnInit() {
    this.auth.user$.subscribe(u => this.user = u);
    this.api.getMe().subscribe({ next: (r: any) => { this.user = r.data; this.auth.updateUser(r.data); } });
    this.api.getMySubscription().subscribe({ next: (r: any) => this.subscription = r.data });
  }

  toggleTheme() {
    this.theme.toggle();
  }

  async confirmLogout() {
    const a = await this.alert.create({
      header: 'Log Out', message: 'Are you sure you want to log out?', cssClass: 'dark-alert',
      buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'Log Out', cssClass: 'danger', handler: () => this.auth.logout() }]
    });
    a.present();
  }

  async editProfile() {
    const a = await this.alert.create({
      header: 'Edit Profile', cssClass: 'dark-alert',
      inputs: [
        { name: 'full_name', type: 'text', value: this.user?.full_name, placeholder: 'Full Name' },
        { name: 'phone', type: 'tel', value: this.user?.phone, placeholder: 'Phone' },
        { name: 'location', type: 'text', value: this.user?.location, placeholder: 'Location' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Save', handler: (data) => {
          const fd = new FormData();
          fd.append('full_name', data.full_name);
          fd.append('phone', data.phone);
          fd.append('location', data.location);
          this.api.updateProfile(fd).subscribe({ next: (r: any) => { this.user = r.data; this.auth.updateUser(r.data); } });
        }}
      ]
    });
    a.present();
  }

  changePhoto() { /* implement file picker */ }
  openLanguage() {}
}