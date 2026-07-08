import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-shop', templateUrl: './shop.page.html', styleUrls: ['./shop.page.scss'] })
export class ShopPage implements OnInit {
  activeTab: 'products' | 'parts' = 'products';
  products: any[] = [];
  parts: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  searchTerm = '';
  loading = false;
  apiBase = environment.uploadsUrl;
  cartCount$ = this.cart.count$;
  private searchTimeout: any;

  constructor(
    private api: ApiService,
    private cart: CartService,
    private router: Router,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data });
  }

  selectCategory(slug: string | null) {
    this.selectedCategory = slug;
    this.loadProducts();
  }

  segmentChanged() {
    if (this.activeTab === 'products' && this.products.length === 0) this.loadProducts();
    if (this.activeTab === 'parts' && this.parts.length === 0) this.loadParts();
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (this.activeTab === 'products') this.loadProducts();
      else this.loadParts();
    }, 400);
  }

  loadProducts() {
    this.loading = true;
    const params: any = {};
    if (this.searchTerm) params.search = this.searchTerm;
    if (this.selectedCategory) params.category = this.selectedCategory;
    this.api.getProducts(params).subscribe({
      next: (r: any) => { this.products = r.data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadParts() {
    this.loading = true;
    const params: any = {};
    if (this.searchTerm) params.search = this.searchTerm;
    this.api.getAllParts(params).subscribe({
      next: (r: any) => { this.parts = r.data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  openProduct(p: any) {
    this.router.navigate(['/app/product', p.id], { queryParams: { mode: 'SHOP' } });
  }

  openPart(p: any) {
    this.router.navigate(['/app/part', p.id]);
  }

  async addProductToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'product', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `${p.name} added to cart`, duration: 1800, color: 'success', position: 'top' });
    t.present();
  }

  async addPartToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `${p.name} added to cart`, duration: 1800, color: 'success', position: 'top' });
    t.present();
  }

  goToCart() {
    this.router.navigate(['/app/cart']);
  }

  doRefresh(event: any) {
    if (this.activeTab === 'products') this.loadProducts();
    else this.loadParts();
    setTimeout(() => event.target.complete(), 800);
  }
}