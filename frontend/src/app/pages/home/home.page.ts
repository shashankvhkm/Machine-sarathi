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
}