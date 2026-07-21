import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-category-detail',
  templateUrl: './category-detail.page.html',
  styleUrls: ['./category-detail.page.scss']
})
export class CategoryDetailPage implements OnInit {
  activeTab: 'products' | 'repair' | 'parts' = 'products';
  categorySlug = '';
  categoryName = '';
  videos: any[] = [];
  parts: any[] = [];
  products: any[] = [];
  loading = false;
  apiBase = environment.uploadsUrl;
  apiUrl = environment.apiUrl;
  cartMap: Record<string, number> = {};

  constructor(
    public i18n: I18nService,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public cart: CartService,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.categorySlug = this.route.snapshot.paramMap.get('slug') || '';
    this.categoryName = this.route.snapshot.queryParams['name'] || '';
    this.cart.items$.subscribe(items => {
      this.cartMap = {};
      items.forEach(i => this.cartMap[`${i.item_type}:${i.item_id}`] = i.quantity);
    });
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    // Products for category
    this.api.getProducts({ category: this.categorySlug }).subscribe({
      next: (r: any) => { this.products = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
    // Videos for category
    this.api.getVideosByCategory(this.categorySlug).subscribe({
      next: (r: any) => this.videos = r.data || []
    });
    // Parts for category
    this.api.getPartsByCategory(this.categorySlug).subscribe({
      next: (r: any) => this.parts = r.data || []
    });
  }

  openProduct(p: any) {
    this.router.navigate(['/app/product', p.id]);
  }
openPart(p: any) {
  this.router.navigate(['/app/part', p.id]);
}
  openVideo(v: any) {
    this.router.navigate(['/app/repair'], { queryParams: { videoId: v.id } });
  }

  getQty(type: 'product' | 'part', id: string) {
    return this.cartMap[`${type}:${id}`] || 0;
  }

  isInCart(type: 'product' | 'part', id: string) {
    return !!this.cartMap[`${type}:${id}`];
  }

  async addPart(e: Event, p: any) {
    e.stopPropagation();
    if (!p.stock || p.stock <= 0) {
      const t = await this.toast.create({ message: 'Out of stock', duration: 1200, color: 'warning', position: 'top' });
      return t.present();
    }
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
  }
  async addProduct(e: Event, p: any) {
  e.stopPropagation();
  if (!p.stock || p.stock <= 0) {
    const t = await this.toast.create({ message: 'Out of stock', duration: 1200, color: 'warning', position: 'top' });
    return t.present();
  }
  this.cart.addItem({ item_type: 'product', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
}

  increase(e: Event, type: 'product' | 'part', p: any) {
    e.stopPropagation();
    const cur = this.getQty(type, p.id);
    if (p.stock && cur >= p.stock) return;
    this.cart.updateQuantity(type, p.id, cur + 1);
  }

  decrease(e: Event, type: 'product' | 'part', p: any) {
    e.stopPropagation();
    const cur = this.getQty(type, p.id);
    this.cart.updateQuantity(type, p.id, cur - 1);
  }

  formatDur(s: number) {
    if (!s) return '';
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  }
}