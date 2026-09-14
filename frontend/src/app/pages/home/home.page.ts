import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-home', templateUrl: './home.page.html', styleUrls: ['./home.page.scss'] })
export class HomePage implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  searchTerm = '';
  loading = false;
  apiBase = environment.uploadsUrl;
  catColors = ['#2874F0', '#FF6900', '#26A541', '#9C27B0', '#E91E63', '#00BCD4', '#F44336', '#009688'];
  private searchTimeout: any;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
  console.log('🟢 HOME PAGE INIT');
  this.loadCategories();
  this.loadProducts();
  }

  loadCategories() {
    this.api.getCategories().subscribe({
      next: (r: any) => { this.categories = r.data || []; },
      error: () => {}
    });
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
    this.api.toggleFavourite(p.id).subscribe({
      next: (r: any) => { p.isFav = r.data?.isFavourite; }
    });
  }

  browsVideos() {
 
  console.log('🔴 BUTTON CLICKED');
  this.router.navigate(['/app/repair']);
  }
  doRefresh(event: any) {
    this.loadProducts();
    setTimeout(() => event.target.complete(), 800);
  }
}