import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reviews',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>Reviews & Ratings</h2>
      </div>

      <div class="filter-bar">
        <label>Type:</label>
        <select [(ngModel)]="reviewType" (change)="onTypeChange()">
          <option value="product">Machine Reviews</option>
          <option value="part">Part Reviews</option>
        </select>

        <label>{{ reviewType === 'product' ? 'Machine' : 'Part' }}:</label>
        <select [(ngModel)]="selectedItem" (change)="loadReviews()">
          <option value="">Select {{ reviewType === 'product' ? 'a machine' : 'a part' }}</option>
          <option *ngFor="let i of items" [value]="i.id">{{ i.name }}</option>
        </select>
      </div>

      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Rating</th>
              <th>Title</th>
              <th>Review</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of reviews">
              <td>
                <div class="user-cell">
                  <img [src]="r.profile_image ? apiBase + r.profile_image : ''" *ngIf="r.profile_image" class="avatar">
                  <div class="avatar-fallback" *ngIf="!r.profile_image">{{ r.full_name?.charAt(0)?.toUpperCase() }}</div>
                  <span>{{ r.full_name }}</span>
                </div>
              </td>
              <td><span class="stars">{{ starString(r.rating) }}</span></td>
              <td class="muted">{{ r.title || '—' }}</td>
              <td class="review-body">{{ r.body || '—' }}</td>
              <td class="muted">{{ r.created_at | date:'mediumDate' }}</td>
              <td class="actions">
                <button class="btn-icon danger" (click)="deleteReview(r)">🗑️</button>
              </td>
            </tr>
            <tr *ngIf="reviews.length === 0 && selectedItem">
              <td colspan="6" class="empty-row">No reviews yet for this {{ reviewType === 'product' ? 'machine' : 'part' }}</td>
            </tr>
            <tr *ngIf="!selectedItem">
              <td colspan="6" class="empty-row">Select {{ reviewType === 'product' ? 'a machine' : 'a part' }} to view its reviews</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="summary-card" *ngIf="aggregate && aggregate.total > 0">
        <div class="big-avg">{{ aggregate.average }}<span class="of5">/5</span></div>
        <div class="agg-meta">
          <span>{{ aggregate.total }} total reviews</span>
          <div class="dist-row" *ngFor="let row of [
            { label: '5★', count: aggregate.five },
            { label: '4★', count: aggregate.four },
            { label: '3★', count: aggregate.three },
            { label: '2★', count: aggregate.two },
            { label: '1★', count: aggregate.one }
          ]">
            <span class="dist-label">{{ row.label }}</span>
            <div class="dist-track"><div class="dist-fill" [style.width]="barWidth(row.count)"></div></div>
            <span class="dist-count">{{ row.count }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .filter-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;
      label { font-size: 14px; color: #9E9E9E; }
      select { padding: 8px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; }
    }
    .table-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden; margin-bottom: 20px; }
    .data-table { width: 100%; border-collapse: collapse;
      th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #1E1E1E; }
      td { padding: 12px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; }
      tr:last-child td { border: none; }
      .muted { color: #666; font-size: 13px; }
      .review-body { max-width: 280px; color: #BDBDBD; }
      .empty-row { text-align: center; color: #666; padding: 32px; }
    }
    .stars { color: #FFC107; letter-spacing: 1px; }
    .user-cell { display: flex; align-items: center; gap: 8px;
      .avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; }
      .avatar-fallback { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg,#1565C0,#00BCD4); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white; }
    }
    .actions { .btn-icon { background: transparent; border: 1px solid #2A2A2A; border-radius: 6px; padding: 5px 8px; cursor: pointer; font-size: 15px; &:hover { background: #1A1A1A; } &.danger:hover { background: rgba(244,67,54,0.1); border-color: #F44336; } } }
    .summary-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; padding: 20px; display: flex; gap: 24px; align-items: center;
      .big-avg { font-size: 40px; font-weight: 800; color: #FFC107; .of5 { font-size: 18px; color: #666; font-weight: 500; } }
      .agg-meta { flex: 1; > span { display: block; font-size: 13px; color: #9E9E9E; margin-bottom: 10px; } }
      .dist-row { display: flex; align-items: center; gap: 8px; margin-bottom: 4px;
        .dist-label { width: 24px; font-size: 12px; color: #9E9E9E; }
        .dist-track { flex: 1; height: 6px; background: #1E1E1E; border-radius: 4px; overflow: hidden; .dist-fill { height: 100%; background: #FFC107; } }
        .dist-count { width: 24px; font-size: 12px; color: #9E9E9E; text-align: right; }
      }
    }
  `]
})
export class ReviewsPageComponent implements OnInit {
  reviewType: 'product' | 'part' = 'product';
  items: any[] = [];
  selectedItem = '';
  reviews: any[] = [];
  aggregate: any = null;
  apiBase = environment.uploadsUrl;

  constructor(private api: AdminApiService) {}

  ngOnInit() {
    this.loadItems();
  }

  onTypeChange() {
    this.selectedItem = '';
    this.reviews = [];
    this.aggregate = null;
    this.loadItems();
  }

  loadItems() {
    if (this.reviewType === 'product') {
      this.api.getProducts().subscribe({ next: (r: any) => this.items = r.data });
    } else {
      this.api.getAllParts().subscribe({ next: (r: any) => this.items = r.data });
    }
  }

  loadReviews() {
    if (!this.selectedItem) return;
    const obs = this.reviewType === 'product'
      ? this.api.getProductReviews(this.selectedItem)
      : this.api.getPartReviews(this.selectedItem);

    obs.subscribe({
      next: (r: any) => {
        this.reviews = r.data;
        this.aggregate = r.aggregate;
      },
    });
  }

  deleteReview(r: any) {
    if (!confirm(`Delete this review by ${r.full_name}?`)) return;
    const obs = this.reviewType === 'product'
      ? this.api.deleteProductReviewAdmin(r.id)
      : this.api.deletePartReviewAdmin(r.id);

    obs.subscribe({ next: () => this.loadReviews() });
  }

  starString(n: number): string {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  barWidth(count: number): string {
    const total = this.aggregate?.total || 1;
    return Math.round((count / total) * 100) + '%';
  }
}