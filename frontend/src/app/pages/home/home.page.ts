import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-home', templateUrl: './home.page.html', styleUrls: ['./home.page.scss'] })
export class HomePage implements OnInit {
  categories: any[] = [];
  filteredCategories: any[] = [];
  searchTerm = '';
  loading = false;
  apiBase = environment.uploadsUrl;
  cartCount$ = this.cart.count$;
  catColors = ['#2874F0','#FF6900','#26A541','#9C27B0','#E91E63','#00BCD4','#F57C00','#4527A0'];

  constructor(public i18n: I18nService, private api: ApiService, private router: Router, private cart: CartService) {}

<<<<<<< HEAD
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
=======
  ngOnInit() { this.loadCategories(); }

 loadCategories() {
  this.loading = true;
  this.api.getCategories().subscribe({
    next: (r: any) => {
      this.categories = r.data || [];
      this.filteredCategories = this.categories;
      this.loading = false;
    },
    error: () => { this.loading = false; }
  });
}
filterCategories() {
  const term = this.searchTerm.trim().toLowerCase();
  this.filteredCategories = !term
    ? this.categories
    : this.categories.filter(c => c.name.toLowerCase().includes(term));
}

  openCategory(cat: any) {
    this.router.navigate(['/app/category', cat.slug], { queryParams: { name: cat.name } });
  }

  doRefresh(event: any) { this.loadCategories(); setTimeout(() => event.target.complete(), 800); }
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
}