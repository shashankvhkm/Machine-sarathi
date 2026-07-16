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
  activeTab: 'repair' | 'parts' = 'repair';
  categorySlug = '';
  categoryName = '';
  videos: any[] = [];
  parts: any[] = [];
  loading = false;
  apiBase = environment.uploadsUrl;
  apiUrl = environment.apiUrl;

  constructor(
    public i18n: I18nService,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private cart: CartService,
    private toast: ToastController
  ) {}

  ngOnInit() {
    this.categorySlug = this.route.snapshot.paramMap.get('slug') || '';
    this.categoryName = this.route.snapshot.queryParams['name'] || 'Category';
    this.loadVideos();
    this.loadParts();
  }

  loadVideos() {
    this.loading = true;
    this.api.getVideosByCategory(this.categorySlug).subscribe({
      next: (r: any) => { this.videos = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadParts() {
    this.api.getPartsByCategory(this.categorySlug).subscribe({
      next: (r: any) => { this.parts = r.data || []; },
      error: () => {}
    });
  }

  openVideo(v: any) {
    this.router.navigate(['/app/repair'], { queryParams: { videoId: v.id } });
  }

  async addPartToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem({ item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock }, 1);
    const t = await this.toast.create({ message: `${p.name} added to cart`, duration: 1800, color: 'success', position: 'top' });
    t.present();
  }

  formatDur(s: number) {
    if (!s) return '';
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  }
}