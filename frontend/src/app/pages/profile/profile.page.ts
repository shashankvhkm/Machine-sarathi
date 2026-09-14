<<<<<<< HEAD
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
=======
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { Router } from '@angular/router';
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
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
showEditModal = false;
savingEdit = false;
editError = '';
editForm: { full_name: string; phone: string; location: string } = { full_name: '', phone: '', location: '' };
  // ── Photo upload state ────────────────────────────────────────────────────
  uploadingPhoto = false;
  avatarPreview: string | null = null;

  @ViewChild('cameraInput') cameraInput!: ElementRef<HTMLInputElement>;
  @ViewChild('galleryInput') galleryInput!: ElementRef<HTMLInputElement>;

  private readonly MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
  private readonly ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  constructor(
    public i18n: I18nService,
    private auth: AuthService, private api: ApiService,
    private alert: AlertController, private toast: ToastController,
    private theme: ThemeService, private voice: VoiceWelcomeService,
<<<<<<< HEAD
      private router: Router
=======
    private router: Router,
    private actionSheet: ActionSheetController,
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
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

  openLanguage() {
    this.router.navigate(['/app/language-select'], { queryParams: { from: 'profile' } });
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

  editProfile() {
  this.editForm = {
    full_name: this.user?.full_name || '',
    phone: this.user?.phone || '',
    location: this.user?.location || '',
  };
  this.editError = '';
  this.showEditModal = true;
}

closeEditModal() {
  this.showEditModal = false;
}

saveEdit() {
  if (!this.editForm.full_name.trim()) {
    this.editError = 'Name cannot be empty';
    return;
  }
  this.editError = '';
  this.savingEdit = true;

  const fd = new FormData();
  fd.append('full_name', this.editForm.full_name.trim());
  fd.append('phone', this.editForm.phone.trim());
  fd.append('location', this.editForm.location.trim());

  this.api.updateProfile(fd).subscribe({
    next: (r: any) => {
      this.user = r.data;
      this.auth.updateUser(r.data);
      this.savingEdit = false;
      this.showEditModal = false;
      this.showToast('Profile updated', 'success');
    },
    error: (err: any) => {
      this.savingEdit = false;
      this.editError = err.error?.message || 'Failed to update profile';
    },
  });
}

  // ── Profile photo ─────────────────────────────────────────────────────────

  async changePhoto() {
    const sheet = await this.actionSheet.create({
      header: 'Update Profile Photo',
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Take Photo', icon: 'camera-outline', handler: () => this.cameraInput.nativeElement.click() },
        { text: 'Choose from Gallery', icon: 'images-outline', handler: () => this.galleryInput.nativeElement.click() },
        { text: 'Cancel', icon: 'close-outline', role: 'cancel' },
      ],
    });
    await sheet.present();
  }
<<<<<<< HEAD
  
  changePhoto() {}
 
=======

  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Reset the input so selecting the same file again still fires 'change' next time
    input.value = '';
    if (!file) return;

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.showToast('Please choose a JPG, PNG, or WEBP image', 'warning');
      return;
    }
    if (file.size > this.MAX_SIZE_BYTES) {
      this.showToast('Image must be smaller than 5MB', 'warning');
      return;
    }

    // Optimistic local preview while the upload happens in the background
    const reader = new FileReader();
    reader.onload = (e: any) => (this.avatarPreview = e.target.result);
    reader.readAsDataURL(file);

    this.uploadPhoto(file);
  }

  private uploadPhoto(file: File) {
    this.uploadingPhoto = true;
    const fd = new FormData();
    fd.append('profile_image', file);
    // Backend overwrites full_name/phone/location on every update — send current values so they aren't wiped
    fd.append('full_name', this.user?.full_name || '');
    fd.append('phone', this.user?.phone || '');
    fd.append('location', this.user?.location || '');

    this.api.updateProfile(fd).subscribe({
      next: (r: any) => {
        this.user = r.data;
        this.auth.updateUser(r.data);
        this.avatarPreview = null; // now sourced from user.profile_image
        this.uploadingPhoto = false;
        this.showToast('Profile photo updated', 'success');
      },
      error: (err: any) => {
        this.uploadingPhoto = false;
        this.avatarPreview = null; // revert to the old photo
        this.showToast(err.error?.message || 'Failed to upload photo', 'danger');
      },
    });
  }

  private async showToast(message: string, color: string) {
    const t = await this.toast.create({ message, duration: 2500, color, position: 'top' });
    t.present();
  }
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
}