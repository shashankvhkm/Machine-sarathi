import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-product', templateUrl: './product.page.html', styleUrls: ['./product.page.scss'] })
export class ProductPage implements OnInit {
  product: any = null;
  videos: any[] = [];
  parts: any[] = [];
  activeTab = 'repair';
  loading = false; loadingVideos = false; loadingParts = false;
  qty = 1;
  apiBase = environment.uploadsUrl;
  cartCount$ = this.cart.count$;
  private productId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private toast: ToastController,
    private alert: AlertController,
    private cart: CartService
  ) {}

  ngOnInit() {
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    this.loadProduct();
    this.loadVideos();
  }

  loadProduct() {
    this.loading = true;
    this.api.getProduct(this.productId).subscribe({
      next: (r: any) => { this.product = r.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  loadVideos() {
    this.loadingVideos = true;
    this.api.getVideosByProduct(this.productId).subscribe({
      next: (r: any) => {
        this.videos = r.data;
        this.loadingVideos = false;
      },
      error: () => this.loadingVideos = false
    });
  }

  loadParts() {
    if (this.parts.length > 0) return;
    this.loadingParts = true;
    this.api.getPartsByProduct(this.productId).subscribe({
      next: (r: any) => { this.parts = r.data; this.loadingParts = false; },
      error: () => this.loadingParts = false
    });
  }

  openVideo(v: any) {
    this.router.navigate(['/app/repair'], { queryParams: { videoId: v.id, productId: this.productId } });
  }

  openPart(p: any) {}

  async addPartToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `${p.name} added to cart`, duration: 2000, color: 'success', position: 'top' });
    t.present();
  }

  async buyNow() {
    this.cart.addItem({ item_type: 'product', item_id: this.productId, name: this.product.name, price: this.product.price, thumbnail: this.product.thumbnail, stock: this.product.stock }, this.qty);
    this.router.navigate(['/app/cart']);
  }

  async addToCart() {
    this.cart.addItem({ item_type: 'product', item_id: this.productId, name: this.product.name, price: this.product.price, thumbnail: this.product.thumbnail, stock: this.product.stock }, this.qty);
    const t = await this.toast.create({ message: 'Added to cart', duration: 2000, color: 'primary', position: 'top' });
    t.present();
  }

  goToCart() {
    this.router.navigate(['/app/cart']);
  }

  formatDuration(s: number): string {
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  hasSpecs(): boolean {
    return Object.keys(this.product.specifications || {}).length > 0;
  }

  getSpecs(): { key: string; value: string }[] {
    return Object.entries(this.product.specifications || {}).map(([key, value]) => ({ key, value: value as string }));
  }
}