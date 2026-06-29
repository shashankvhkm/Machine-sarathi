import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-home', templateUrl: './home.page.html', styleUrls: ['./home.page.scss'] })
export class HomePage implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  searchTerm = '';
  loading = false;
  user: any = null;
  apiBase = environment.uploadsUrl;
  private searchTimeout: any;

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.user = this.auth.getStoredUser();
    this.auth.user$.subscribe(u => this.user = u);
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data });
  }

  loadProducts() {
    this.loading = true;
    const params: any = {};
    if (this.selectedCategory) params.category = this.selectedCategory;
    if (this.searchTerm) params.search = this.searchTerm;
    this.api.getProducts(params).subscribe({
      next: (r: any) => { this.products = r.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  selectCategory(slug: string | null) {
    this.selectedCategory = slug;
    this.loadProducts();
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadProducts(), 400);
  }

  openProduct(p: any) {
    this.router.navigate(['/app/product', p.id]);
  }

  toggleFav(e: Event, p: any) {
    e.stopPropagation();
    this.api.toggleFavourite(p.id).subscribe({ next: (r: any) => p.isFav = r.data.isFavourite });
  }

  doRefresh(event: any) {
    this.loadProducts();
    setTimeout(() => event.target.complete(), 1000);
  }
}