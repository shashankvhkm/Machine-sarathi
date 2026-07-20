import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-videos',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>Repair Videos</h2>
        <button class="btn-primary" (click)="openForm()">+ Add Video</button>
      </div>

      <!-- Product filter -->
      <div class="filter-bar">
        <label>Filter by Product:</label>
        <select [(ngModel)]="selectedProduct" (change)="loadVideos()">
          <option value="">All Products</option>
          <option *ngFor="let p of products" [value]="p.id">{{ p.name }}</option>
        </select>
      </div>

      <div class="videos-grid">
        <div class="video-card" *ngFor="let v of videos">
          <div class="video-thumb">
            <img [src]="v.thumbnail ? apiBase + v.thumbnail : ''" alt="">
            <div class="play-icon">▶</div>
            <span class="type-badge" [class.free]="v.is_free" [class.paid]="!v.is_free">
              {{ v.is_free ? 'FREE' : '₹' + v.price }}
            </span>
          </div>
          <div class="video-info">
            <h4>{{ v.title }}</h4>
            <p>{{ v.description | slice:0:80 }}{{ v.description?.length > 80 ? '...' : '' }}</p>
            <div class="video-meta">
              <span>{{ v.duration ? formatDur(v.duration) : 'N/A' }}</span>
              <span>{{ v.views }} views</span>
              <span class="status" [class.active]="v.is_active">{{ v.is_active ? 'Active' : 'Hidden' }}</span>
            </div>
            <div class="video-actions">
              <button class="btn-sm" (click)="openForm(v)">✏️ Edit</button>
              <button class="btn-sm danger" (click)="deleteVideo(v)">🗑️ Delete</button>
            </div>
          </div>
        </div>
        <div class="empty-state" *ngIf="videos.length === 0">
          <p>🎬 No videos yet. Click "Add Video" to upload a repair guide.</p>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" *ngIf="showForm" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editing ? 'Edit Video' : 'Add Repair Video' }}</h3>
            <button class="close-btn" (click)="closeForm()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Product *</label>
              <select [(ngModel)]="form.product_id">
                <option value="">Select product</option>
                <option *ngFor="let p of products" [value]="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Title *</label>
              <input type="text" [(ngModel)]="form.title" placeholder="e.g. How to fix the needle mechanism">
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea [(ngModel)]="form.description" rows="3" placeholder="Describe what this video covers..."></textarea>
            </div>
            <div *ngIf="!editing">
              <div class="form-group">
                <label>Video File *</label>
                <input type="file" accept="video/*" (change)="onVideo($event)">
                <p class="hint" *ngIf="videoFile">Selected: {{ videoFile.name }}</p>
              </div>
              <p class="or-divider">— OR paste URL —</p>
              <div class="form-group">
                <label>Video URL</label>
                <input type="text" [(ngModel)]="form.video_url" placeholder="https://...">
              </div>
            </div>
            <div class="form-group">
              <label>Thumbnail Image</label>
              <input type="file" accept="image/*" (change)="onThumb($event)">
              <img *ngIf="thumbPreview" [src]="thumbPreview" class="img-preview" alt="">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Duration (seconds)</label>
                <input type="number" [(ngModel)]="form.duration" placeholder="e.g. 300 required">
              </div>
              <div class="form-group">
                <label>Video Type</label>
                <select [(ngModel)]="form.is_free">
                  <option [ngValue]="true">Free</option>
                  <option [ngValue]="false">Paid</option>
                </select>
              </div>
            </div>
            <div class="form-group" *ngIf="!form.is_free">
              <label>Price (₹)</label>
              <input type="number" [(ngModel)]="form.price" placeholder="0">
            </div>
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="form.is_active"> Active (visible to users)
            </label>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeForm()">Cancel</button>
            <button class="btn-primary" (click)="save()" [disabled]="saving">
              {{ saving ? 'Saving...' : (editing ? 'Update' : 'Upload') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .filter-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; label { font-size: 14px; color: #9E9E9E; } select { padding: 8px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; cursor: pointer; } }
    .videos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .video-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden;
      .video-thumb { position: relative; height: 160px; background: #1A1A1A; img { width: 100%; height: 100%; object-fit: cover; } .play-icon { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 36px; color: rgba(255,255,255,0.7); background: rgba(0,0,0,0.3); } .type-badge { position: absolute; top: 8px; right: 8px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; &.free { background: rgba(76,175,80,0.9); color: white; } &.paid { background: rgba(255,152,0,0.9); color: white; } } }
      .video-info { padding: 14px; h4 { font-size: 14px; font-weight: 700; margin: 0 0 6px; } p { color: #9E9E9E; font-size: 12px; margin: 0 0 10px; line-height: 1.4; } .video-meta { display: flex; gap: 10px; margin-bottom: 12px; span { font-size: 11px; color: #666; &.status { color: #F44336; &.active { color: #4CAF50; } } } } .video-actions { display: flex; gap: 8px; } }
    }
    .empty-state { grid-column: 1/-1; background: #111; border: 1px solid #1E1E1E; border-radius: 14px; padding: 48px; text-align: center; color: #666; font-size: 15px; }
    .btn-primary { padding: 10px 20px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.6; } }
    .btn-secondary { padding: 10px 20px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; }
    .btn-sm { padding: 6px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 6px; color: white; font-size: 12px; cursor: pointer; &.danger { border-color: rgba(244,67,54,0.4); color: #F44336; } }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 580px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 18px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; } }
    .modal-body { padding: 20px 24px; overflow-y: auto; flex: 1; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #1E1E1E; display: flex; justify-content: flex-end; gap: 10px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; font-weight: 500; } input[type=text], input[type=number], select, textarea { width: 100%; padding: 10px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; font-family: inherit; &:focus { border-color: #2196F3; } } textarea { resize: vertical; } }
    .hint { color: #666; font-size: 12px; margin-top: 4px; }
    .or-divider { text-align: center; color: #444; font-size: 12px; margin: 4px 0 12px; }
    .img-preview { width: 80px; height: 60px; object-fit: cover; border-radius: 6px; margin-top: 8px; }
    .checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; input { width: auto; } }
  `]
})
export class VideosPageComponent implements OnInit {
  products: any[] = []; videos: any[] = [];
  selectedProduct = ''; showForm = false; editing: any = null; saving = false;
  videoFile: File | null = null; thumbFile: File | null = null; thumbPreview = '';
  apiBase = environment.uploadsUrl;
  form: any = { product_id: '', title: '', description: '', video_url: '', duration: null, is_free: true, price: 0, is_active: true };

  constructor(private api: AdminApiService) {}

  ngOnInit() {
    this.api.getProducts().subscribe({ next: (r: any) => { this.products = r.data; if (this.products.length) { this.selectedProduct = this.products[0].id; this.loadVideos(); } } });
  }

  loadVideos() {
    if (!this.selectedProduct) return;
    this.api.getVideosByProduct(this.selectedProduct).subscribe({ next: (r: any) => this.videos = r.data });
  }

  openForm(v?: any) {
    this.editing = v || null;
    if (v) this.form = { product_id: v.product_id, title: v.title, description: v.description, video_url: v.video_url, duration: v.duration, is_free: v.is_free, price: v.price, is_active: v.is_active };
    else this.form = { product_id: this.selectedProduct, title: '', description: '', video_url: '', duration: null, is_free: true, price: 0, is_active: true };
    this.videoFile = null; this.thumbFile = null; this.thumbPreview = v?.thumbnail ? this.apiBase + v.thumbnail : '';
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }
  onVideo(e: any) { this.videoFile = e.target.files[0]; }
  onThumb(e: any) {
    this.thumbFile = e.target.files[0];
    if (this.thumbFile) { const r = new FileReader(); r.onload = (ev: any) => this.thumbPreview = ev.target.result; r.readAsDataURL(this.thumbFile); }
  }

  save() {
    this.saving = true;
    if (this.editing) {

    const fd = new FormData();

    Object.entries(this.form).forEach(([k, v]) => {
        fd.append(k, String(v));
    });

    if (this.videoFile) {
        fd.append('video', this.videoFile);
    }

    if (this.thumbFile) {
        fd.append('thumbnail', this.thumbFile);
    }

    this.api.updateVideo(this.editing.id, fd)
        .subscribe({
            next: () => {
                this.saving = false;
                this.closeForm();
                this.loadVideos();
            },
            error: () => this.saving = false
        });

}else {
      const fd = new FormData();
      Object.entries(this.form).forEach(([k, v]) => fd.append(k, String(v)));
      if (this.videoFile) fd.append('video', this.videoFile);
      if (this.thumbFile) fd.append('thumbnail', this.thumbFile);
      this.api.createVideo(fd).subscribe({ next: () => { this.saving = false; this.closeForm(); this.loadVideos(); }, error: () => this.saving = false });
    }
  }

  deleteVideo(v: any) {
    if (!confirm(`Delete "${v.title}"?`)) return;
    this.api.deleteVideo(v.id).subscribe({ next: () => this.loadVideos() });
  }

  formatDur(s: number) { return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`; }
}
