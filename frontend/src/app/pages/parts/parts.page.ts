import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-parts', templateUrl: './parts.page.html', styleUrls: ['./parts.page.scss'] })
export class PartsPage implements OnInit {
  parts: any[] = []; loading = false;
  apiBase = environment.uploadsUrl;
  constructor(private route: ActivatedRoute, private api: ApiService, private toast: ToastController, private router: Router, private cart: CartService) {}
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('productId');
    if (id) { this.loading = true; this.api.getPartsByProduct(id).subscribe({ next: (r: any) => { this.parts = r.data; this.loading = false; }, error: () => this.loading = false }); }
  }
  openPart(p: any) {
    this.router.navigate(['/app/part', p.id]);
  }
  async addToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `${p.name} added`, duration: 2000, color: 'success', position: 'top' }); t.present();
  }
}