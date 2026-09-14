import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController, AlertController, ModalController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { PaymentService } from '../../services/payment.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { Location } from '@angular/common';

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
})
export class ProductPage implements OnInit {
  product: any = null;
  parts: any[] = [];
  loading = false;
  loadingParts = false;

  // Buy
  qty = 1;
  purchasing = false;

  // Reviews
  reviews: any[] = [];
  reviewAggregate: any = null;
  myReview: any = null;
  loadingReviews = false;
  showReviewForm = false;
  reviewRating = 0;
  reviewTitle = '';
  reviewBody = '';
  submittingReview = false;
  hoverRating = 0;

  apiBase = environment.uploadsUrl;
  cartCount$ = this.cart.count$;
  private productId = '';
  mode: 'TABS' | 'SHOP' = 'SHOP';
  activeTab: 'repair' | 'parts' | 'buy' = 'repair';
  private currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private cart: CartService,
    private payment: PaymentService,
    private auth: AuthService,
    private toast: ToastController,
    private alert: AlertController,
    private location: Location,
  ) {}

  ngOnInit() {
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    this.mode = (this.route.snapshot.queryParamMap.get('mode') as any) || 'SHOP';
    this.currentUser = this.auth.getStoredUser();
    this.auth.user$.subscribe(u => (this.currentUser = u));
    this.loadProduct();
    this.loadParts();
    if (this.mode === 'SHOP') {
      this.loadReviews();
    } else {
      this.loadVideos();
    }
  }

  // ── Data loading ────────────────────────────────────────────────────────────
  currentImageIndex = 0;

  get allImages(): string[] {
  if (!this.product) return [];
  const imgs: string[] = [];
  if (this.product.thumbnail) imgs.push(this.product.thumbnail);
  if (this.product.images && Array.isArray(this.product.images)) {
    imgs.push(...this.product.images.filter((i: string) => i !== this.product.thumbnail));
  }
  return imgs;
  }

onImageScroll(event: any) {
  const el = event.target;
  const width = el.clientWidth;
  this.currentImageIndex = Math.round(el.scrollLeft / width);
}
  videos: any[] = [];
  loadingVideos = false;

  loadVideos() {
    this.loadingVideos = true;
    this.api.getVideosByProduct(this.productId).subscribe({
      next: (r: any) => { this.videos = r.data; this.loadingVideos = false; },
      error: () => (this.loadingVideos = false),
    });
  }
goBack() {
  this.location.back();
}
  loadProduct() {
    this.loading = true;
    this.api.getProduct(this.productId).subscribe({
      next: (r: any) => { this.product = r.data; this.loading = false; },
      error: () => (this.loading = false),
    });
  }

  loadParts() {
    this.loadingParts = true;
    this.api.getPartsByProduct(this.productId).subscribe({
      next: (r: any) => { this.parts = r.data; this.loadingParts = false; },
      error: () => (this.loadingParts = false),
    });
  }

  loadReviews() {
    this.loadingReviews = true;
    this.api.getReviews(this.productId).subscribe({
      next: (r: any) => {
        this.reviews = r.data;
        this.reviewAggregate = r.aggregate;
        this.myReview = r.myReview;
        if (this.myReview) {
          this.reviewRating = this.myReview.rating;
          this.reviewTitle  = this.myReview.title  || '';
          this.reviewBody   = this.myReview.body   || '';
        }
        this.loadingReviews = false;
      },
      error: () => (this.loadingReviews = false),
    });
  }

  // ── Specs ───────────────────────────────────────────────────────────────────

  hasSpecs(): boolean {
    return Object.keys(this.product?.specifications || {}).length > 0;
  }

  getSpecs(): { key: string; value: string }[] {
    return Object.entries(this.product?.specifications || {}).map(([key, value]) => ({
      key,
      value: String(value),
    }));
  }

  // ── Cart / Buy ───────────────────────────────────────────────────────────────

  openPart(p: any) {
    this.router.navigate(['/app/part', p.id]);
  }

  openVideo(v: any) {
    this.router.navigate(['/app/repair'], { queryParams: { videoId: v.id, productId: this.productId } });
  }

  addToCart() {
    if (!this.product) return;
    this.cart.addItem(
      {
        item_type: 'product',
        item_id: this.productId,
        name: this.product.name,
        price: this.product.price,
        thumbnail: this.product.thumbnail,
        stock: this.product.stock,
      },
      this.qty,
    );
    this.showToast('Added to cart', 'success');
  }

  buyNow() {
    this.addToCart();
    this.router.navigate(['/app/cart']);
  }

  async addPartToCart(e: Event, p: any) {
    e.stopPropagation();
    this.cart.addItem(
      { item_type: 'part', item_id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, stock: p.stock },
      1,
    );
    this.showToast(`${p.name} added to cart`, 'success');
  }

  changeQty(delta: number) {
    const next = this.qty + delta;
    if (next < 1 || next > (this.product?.stock || 99)) return;
    this.qty = next;
  }

  goToCart() { this.router.navigate(['/app/cart']); }

  // ── Reviews ─────────────────────────────────────────────────────────────────

  openReviewForm() {
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.showReviewForm = true;
  }

  closeReviewForm() { this.showReviewForm = false; }

  setRating(r: number) { this.reviewRating = r; }
  setHover(r: number)  { this.hoverRating = r; }
  clearHover()         { this.hoverRating = 0; }

  async submitReview() {
    if (this.reviewRating === 0) {
      this.showToast('Please select a star rating', 'warning');
      return;
    }
    this.submittingReview = true;
    this.api
      .submitReview(this.productId, {
        rating: this.reviewRating,
        title:  this.reviewTitle.trim() || undefined,
        body:   this.reviewBody.trim()  || undefined,
      })
      .subscribe({
        next: () => {
          this.showToast(this.myReview ? 'Review updated' : 'Review submitted', 'success');
          this.showReviewForm = false;
          this.submittingReview = false;
          this.loadReviews();
        },
        error: (err: any) => {
          this.submittingReview = false;
          this.showToast(err.error?.message || 'Failed to submit review', 'danger');
        },
      });
  }

  async confirmDeleteReview(review: any) {
    const a = await this.alert.create({
      header: 'Delete Review',
      message: 'Remove your review?',
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          cssClass: 'danger',
          handler: () => {
            this.api.deleteReview(review.id).subscribe({
              next: () => {
                this.showToast('Review deleted', 'success');
                this.myReview       = null;
                this.reviewRating   = 0;
                this.reviewTitle    = '';
                this.reviewBody     = '';
                this.loadReviews();
              },
              error: () => this.showToast('Failed to delete', 'danger'),
            });
          },
        },
      ],
    });
    a.present();
  }

  ratingBarWidth(count: number): string {
    const total = this.reviewAggregate?.total || 1;
    return Math.round((count / total) * 100) + '%';
  }

  starsArray(n: number): boolean[] {
    return [1, 2, 3, 4, 5].map(i => i <= Math.round(n));
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  formatDuration(s: number): string {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  private async showToast(message: string, color: string) {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'top' });
    t.present();
  }

  doRefresh(event: any) {
    const tasks = [this.loadProductAsync()];
    if (this.mode === 'SHOP') {
      tasks.push(this.loadPartsAsync(), this.loadReviewsAsync());
    } else {
      tasks.push(this.loadVideosAsync(), this.loadPartsAsync());
    }
    Promise.all(tasks).then(() => event.target.complete());
  }

  private loadVideosAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getVideosByProduct(this.productId).subscribe({ next: (r: any) => { this.videos = r.data; res(); }, error: () => res() });
    });
  }

  private loadProductAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getProduct(this.productId).subscribe({ next: (r: any) => { this.product = r.data; res(); }, error: () => res() });
    });
  }

  private loadPartsAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getPartsByProduct(this.productId).subscribe({ next: (r: any) => { this.parts = r.data; res(); }, error: () => res() });
    });
  }

  private loadReviewsAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getReviews(this.productId).subscribe({
        next: (r: any) => { this.reviews = r.data; this.reviewAggregate = r.aggregate; this.myReview = r.myReview; res(); },
        error: () => res(),
      });
    });
  }
}