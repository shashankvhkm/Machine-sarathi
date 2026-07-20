import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';
import { Location } from '@angular/common';

@Component({ selector: 'app-shop', templateUrl: './shop.page.html', styleUrls: ['./shop.page.scss'] })
export class ShopPage implements OnInit {
  activeTab: 'machines' | 'parts' = 'machines';
  products: any[] = [];
  parts: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  searchTerm = '';
  loading = false;
  apiBase = environment.uploadsUrl;
  cartMap: Record<string, number> = {};

  constructor(
    public i18n: I18nService,
    private api: ApiService, public cart: CartService,
    private router: Router, private route: ActivatedRoute,
    private toast: ToastController,
    private location: Location,
  ) {}

  ngOnInit() {
    this.cart.items$.subscribe(items => {
      this.cartMap = {};
      items.forEach(i => this.cartMap[`${i.item_type}:${i.item_id}`] = i.quantity);
    });
    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || null;
      this.loadCategories();
      this.loadProducts();
      this.loadParts();
    });
  }

  loadCategories() {
    this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data || [] });
  }
goBack() {
  this.location.back();
}
  selectCategory(slug: string | null) {
    this.selectedCategory = slug;
    if (this.activeTab === 'machines') this.loadProducts();
    else this.loadParts();
  }

  onSearch() {
    clearTimeout((this as any)._st);
    (this as any)._st = setTimeout(() => {
      this.activeTab === 'machines' ? this.loadProducts() : this.loadParts();
    }, 400);
  }

  loadProducts() {
    this.loading = true;
    const params: any = {};
    if (this.searchTerm) params.search = this.searchTerm;
    if (this.selectedCategory) params.category = this.selectedCategory;
    this.api.getProducts(params).subscribe({
      next: (r: any) => { this.products = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadParts() {
    this.loading = true;
    const params: any = {};
    if (this.searchTerm) params.search = this.searchTerm;
    this.api.getAllParts(params).subscribe({
      next: (r: any) => { this.parts = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  tabChanged(tab: 'machines' | 'parts') {
    this.activeTab = tab;
    this.searchTerm = '';
    if (tab === 'machines') this.loadProducts();
    else this.loadParts();
  }

  openProduct(p: any) { this.router.navigate(['/app/product', p.id]); }

  getQty(type: 'product' | 'part', id: string) {
    return this.cartMap[`${type}:${id}`] || 0;
  }

  isInCart(type: 'product' | 'part', id: string) {
    return !!this.cartMap[`${type}:${id}`];
  }

  async addProduct(e: Event, p: any) {
    e.stopPropagation();
    if (!p.stock || p.stock <= 0) {
      const t = await this.toast.create({ message: 'Out of stock', duration: 1200, color: 'warning', position: 'top' });
      return t.present();
    }
    this.cart.addItem({ item_type: 'product', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
  }

  async addPart(e: Event, p: any) {
    e.stopPropagation();
    if (!p.stock || p.stock <= 0) {
      const t = await this.toast.create({ message: 'Out of stock', duration: 1200, color: 'warning', position: 'top' });
      return t.present();
    }
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
  }

  increase(e: Event, type: 'product' | 'part', p: any) {
    e.stopPropagation();
    const cur = this.getQty(type, p.id);
    if (p.stock && cur >= p.stock) return;
    this.cart.updateQuantity(type, p.id, cur + 1);
  }

  decrease(e: Event, type: 'product' | 'part', p: any) {
    e.stopPropagation();
    this.cart.updateQuantity(type, p.id, this.getQty(type, p.id) - 1);
  }

  goToCart() { this.router.navigate(['/app/cart']); }
  doRefresh(event: any) {
    this.activeTab === 'machines' ? this.loadProducts() : this.loadParts();
    setTimeout(() => event.target.complete(), 800);
  }

openPart(p: any) { this.router.navigate(['/app/part', p.id]); }
}