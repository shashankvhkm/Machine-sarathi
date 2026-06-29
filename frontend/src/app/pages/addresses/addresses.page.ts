import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({ selector: 'app-addresses', templateUrl: './addresses.page.html', styleUrls: ['./addresses.page.scss'] })
export class AddressesPage implements OnInit {
  addresses: any[] = [];
  loading = false;

  constructor(
    private api: ApiService,
    private router: Router,
    private alert: AlertController,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.getAddresses().subscribe({
      next: (r: any) => { this.addresses = r.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  addNew() {
    this.router.navigate(['/app/address-form']);
  }

  edit(a: any) {
    this.router.navigate(['/app/address-form', a.id]);
  }

  setDefault(a: any) {
    if (a.is_default) return;
    this.api.setDefaultAddress(a.id).subscribe({ next: () => this.load() });
  }

  async remove(a: any) {
    const alertEl = await this.alert.create({
      header: 'Remove Address',
      message: `Delete the address labelled "${a.label}"?`,
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', cssClass: 'danger', handler: () => {
          this.api.deleteAddress(a.id).subscribe({
            next: async () => {
              this.load();
              const t = await this.toast.create({ message: 'Address removed', duration: 1800, color: 'success', position: 'top' });
              t.present();
            }
          });
        }}
      ]
    });
    alertEl.present();
  }
}