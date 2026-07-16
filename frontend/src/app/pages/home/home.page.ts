import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { I18nService } from '../../services/i18n.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-home', templateUrl: './home.page.html', styleUrls: ['./home.page.scss'] })
export class HomePage implements OnInit {
  categories: any[] = [];
  loading = false;
  apiBase = environment.uploadsUrl;

  // Colorful backgrounds for category cards
  catColors = [
    { bg: '#E3F2FD', icon: '#1565C0', border: '#90CAF9' },
    { bg: '#FFF3E0', icon: '#E65100', border: '#FFCC80' },
    { bg: '#E8F5E9', icon: '#2E7D32', border: '#A5D6A7' },
    { bg: '#F3E5F5', icon: '#6A1B9A', border: '#CE93D8' },
    { bg: '#FCE4EC', icon: '#880E4F', border: '#F48FB1' },
    { bg: '#E0F7FA', icon: '#00695C', border: '#80DEEA' },
    { bg: '#FFF8E1', icon: '#F57F17', border: '#FFE082' },
    { bg: '#EDE7F6', icon: '#4527A0', border: '#B39DDB' },
  ];

  constructor(public i18n: I18nService, private api: ApiService, private router: Router) {}

  ngOnInit() { this.loadCategories(); }

  loadCategories() {
    this.loading = true;
    this.api.getCategories().subscribe({
      next: (r: any) => { this.categories = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

openCategory(cat: any) {
  this.router.navigate(['/app/category', cat.slug], {
    queryParams: { name: cat.name }
  });
}

  doRefresh(event: any) {
    this.loadCategories();
    setTimeout(() => event.target.complete(), 800);
  }
}