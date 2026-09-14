import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { Location } from '@angular/common';


@Component({
  selector: 'app-part-detail',
  templateUrl: './part-detail.page.html',
  styleUrls: ['./part-detail.page.scss'],
})
export class PartDetailPage implements OnInit {
  part: any = null;
  loading = false;

  qty = 1;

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
  private partId = '';
  private currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private cart: CartService,
    private auth: AuthService,
    private toast: ToastController,
    private alert: AlertController,
    private location: Location,
  ) {}

  ngOnInit() {
    this.partId = this.route.snapshot.paramMap.get('id') || '';
    this.currentUser = this.auth.getStoredUser();
    this.auth.user$.subscribe(u => (this.currentUser = u));
    this.loadPart();
    this.loadReviews();
  }

  loadPart() {
    this.loading = true;
    this.api.getPart(this.partId).subscribe({
      next: (r: any) => { this.part = r.data; this.loading = false; },
      error: () => (this.loading = false),
    });
  }

  loadReviews() {
    this.loadingReviews = true;
    this.api.getPartReviews(this.partId).subscribe({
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
goBack() {
  this.location.back();
}
  addToCart() {
    if (!this.part) return;
    this.cart.addItem(
      {
        item_type: 'part',
        item_id: this.partId,
        name: this.part.name,
        price: this.part.price,
        thumbnail: this.part.thumbnail,
        stock: this.part.stock,
      },
      this.qty,
    );
    this.showToast('Added to cart', 'success');
  }

  buyNow() {
    this.addToCart();
    this.router.navigate(['/app/cart']);
  }

  changeQty(delta: number) {
    const next = this.qty + delta;
    if (next < 1 || next > (this.part?.stock || 99)) return;
    this.qty = next;
  }

  goToCart() { this.router.navigate(['/app/cart']); }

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
      .submitPartReview(this.partId, {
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
            this.api.deletePartReview(review.id).subscribe({
              next: () => {
                this.showToast('Review deleted', 'success');
                this.myReview     = null;
                this.reviewRating = 0;
                this.reviewTitle  = '';
                this.reviewBody   = '';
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

  private async showToast(message: string, color: string) {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'top' });
    t.present();
  }

  doRefresh(event: any) {
    Promise.all([this.loadPartAsync(), this.loadReviewsAsync()]).then(() => event.target.complete());
  }

  private loadPartAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getPart(this.partId).subscribe({ next: (r: any) => { this.part = r.data; res(); }, error: () => res() });
    });
  }

  private loadReviewsAsync(): Promise<void> {
    return new Promise(res => {
      this.api.getPartReviews(this.partId).subscribe({
        next: (r: any) => { this.reviews = r.data; this.reviewAggregate = r.aggregate; this.myReview = r.myReview; res(); },
        error: () => res(),
      });
    });
  }
}