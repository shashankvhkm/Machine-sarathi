import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-shop', templateUrl: './shop.page.html', styleUrls: ['./shop.page.scss'] })
export class ShopPage implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  searchTerm = '';
  loading = false;
  apiBase = environment.uploadsUrl;
  cartCount$ = this.cart.count$;
  private searchTimeout: any;

  constructor(
    public i18n: I18nService,
    private api: ApiService, private cart: CartService,
    private router: Router, private route: ActivatedRoute,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || null;
      this.loadCategories();
      this.loadProducts();
    });
  }

  loadCategories() {
    this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data || [] });
  }

  selectCategory(slug: string | null) {
    this.selectedCategory = slug;
    this.loadProducts();
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadProducts(), 400);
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

  openProduct(p: any) { this.router.navigate(['/app/product', p.id]); }

  async addToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'product', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `Added to cart`, duration: 1600, color: 'success', position: 'top' });
    t.present();
  }

  goToCart() { this.router.navigate(['/app/cart']); }

  doRefresh(event: any) { this.loadProducts(); setTimeout(() => event.target.complete(), 800); }
}