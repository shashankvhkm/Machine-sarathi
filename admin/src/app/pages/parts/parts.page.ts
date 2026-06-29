import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-parts',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>Machine Parts</h2>
        <button class="btn-primary" (click)="openForm()">+ Add Part</button>
      </div>
      <div class="filter-bar">
        <label>Product:</label>
        <select [(ngModel)]="selectedProduct" (change)="loadParts()">
          <option value="">Select a product</option>
          <option *ngFor="let p of products" [value]="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th>Image</th><th>Name</th><th>Part #</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of parts">
              <td><img [src]="p.thumbnail ? apiBase + p.thumbnail : ''" class="thumb" alt=""></td>
              <td><strong>{{ p.name }}</strong></td>
              <td class="muted">{{ p.part_number || '—' }}</td>
              <td>₹{{ p.price | number }}</td>
              <td>{{ p.stock }}</td>
              <td><span class="badge" [class.active]="p.is_active" [class.inactive]="!p.is_active">{{ p.is_active ? 'Active' : 'Hidden' }}</span></td>
              <td class="actions">
                <button class="btn-icon" (click)="openForm(p)">✏️</button>
                <button class="btn-icon" (click)="deletePart(p)">🗑️</button>
              </td>
            </tr>
            <tr *ngIf="parts.length === 0 && selectedProduct"><td colspan="7" class="empty-row">No parts found for this product</td></tr>
            <tr *ngIf="!selectedProduct"><td colspan="7" class="empty-row">Select a product to view its parts</td></tr>
          </tbody>
        </table>
      </div>

      <div class="modal-overlay" *ngIf="showForm" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header"><h3>{{ editing ? 'Edit Part' : 'Add Part' }}</h3><button class="close-btn" (click)="closeForm()">✕</button></div>
          <div class="modal-body">
            <div class="form-group"><label>Product *</label><select [(ngModel)]="form.product_id"><option value="">Select</option><option *ngFor="let p of products" [value]="p.id">{{ p.name }}</option></select></div>
            <div class="form-row">
              <div class="form-group"><label>Part Name *</label><input type="text" [(ngModel)]="form.name" placeholder="e.g. Needle Bar"></div>
              <div class="form-group"><label>Part Number</label><input type="text" [(ngModel)]="form.part_number" placeholder="e.g. NB-001"></div>
            </div>
            <div class="form-group"><label>Description</label><textarea [(ngModel)]="form.description" rows="2"></textarea></div>
            <div class="form-row">
              <div class="form-group"><label>Price (₹) *</label><input type="number" [(ngModel)]="form.price"></div>
              <div class="form-group"><label>Stock *</label><input type="number" [(ngModel)]="form.stock"></div>
            </div>
            <div class="form-group"><label>Thumbnail</label><input type="file" accept="image/*" (change)="onThumb($event)"><img *ngIf="thumbPreview" [src]="thumbPreview" class="img-preview" alt=""></div>
            <div class="form-group"><label>Additional Images</label><input type="file" accept="image/*" multiple (change)="onImages($event)"></div>
            <label class="checkbox-label" *ngIf="editing"><input type="checkbox" [(ngModel)]="form.is_active"> Active</label>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeForm()">Cancel</button>
            <button class="btn-primary" (click)="save()" [disabled]="saving">{{ saving ? 'Saving...' : (editing ? 'Update' : 'Create') }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .filter-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; label { font-size: 14px; color: #9E9E9E; } select { padding: 8px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; } }
    .table-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #1E1E1E; } td { padding: 12px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; } tr:last-child td { border: none; } .thumb { width: 44px; height: 44px; object-fit: cover; border-radius: 8px; background: #1A1A1A; } .muted { color: #666; font-size: 13px; } .empty-row { text-align: center; color: #666; padding: 32px; } }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; &.active { background: rgba(76,175,80,0.15); color: #4CAF50; } &.inactive { background: rgba(244,67,54,0.15); color: #F44336; } }
    .actions { display: flex; gap: 6px; .btn-icon { background: transparent; border: 1px solid #2A2A2A; border-radius: 6px; padding: 5px 8px; cursor: pointer; font-size: 15px; &:hover { background: #1A1A1A; } } }
    .btn-primary { padding: 10px 20px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.6; } }
    .btn-secondary { padding: 10px 20px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 560px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 18px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; } }
    .modal-body { padding: 20px 24px; overflow-y: auto; flex: 1; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #1E1E1E; display: flex; justify-content: flex-end; gap: 10px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; font-weight: 500; } input[type=text], input[type=number], select, textarea { width: 100%; padding: 10px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; font-family: inherit; &:focus { border-color: #2196F3; } } textarea { resize: vertical; } }
    .img-preview { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; margin-top: 8px; }
    .checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; }
  `]
})
export class PartsPageComponent implements OnInit {
  products: any[] = []; parts: any[] = []; selectedProduct = '';
  showForm = false; editing: any = null; saving = false;
  thumbFile: File | null = null; imageFiles: File[] = []; thumbPreview = '';
  apiBase = environment.uploadsUrl;
  form: any = { product_id: '', name: '', part_number: '', description: '', price: 0, stock: 0, is_active: true };

  constructor(private api: AdminApiService) {}
  ngOnInit() { this.api.getProducts().subscribe({ next: (r: any) => this.products = r.data }); }

  loadParts() {
    if (!this.selectedProduct) return;
    this.api.getPartsByProduct(this.selectedProduct).subscribe({ next: (r: any) => this.parts = r.data });
  }

  openForm(p?: any) {
    this.editing = p || null;
    if (p) this.form = { product_id: p.product_id, name: p.name, part_number: p.part_number, description: p.description, price: p.price, stock: p.stock, is_active: p.is_active };
    else this.form = { product_id: this.selectedProduct, name: '', part_number: '', description: '', price: 0, stock: 0, is_active: true };
    this.thumbFile = null; this.imageFiles = []; this.thumbPreview = p?.thumbnail ? this.apiBase + p.thumbnail : '';
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }
  onThumb(e: any) { this.thumbFile = e.target.files[0]; if (this.thumbFile) { const r = new FileReader(); r.onload = (ev: any) => this.thumbPreview = ev.target.result; r.readAsDataURL(this.thumbFile); } }
  onImages(e: any) { this.imageFiles = Array.from(e.target.files); }

  save() {
    this.saving = true;
    const fd = new FormData();
    Object.entries(this.form).forEach(([k, v]) => fd.append(k, String(v)));
    if (this.thumbFile) fd.append('thumbnail', this.thumbFile);
    this.imageFiles.forEach(f => fd.append('images', f));
    const obs = this.editing ? this.api.updatePart(this.editing.id, this.form) : this.api.createPart(fd);
    obs.subscribe({ next: () => { this.saving = false; this.closeForm(); this.loadParts(); }, error: () => this.saving = false });
  }

  deletePart(p: any) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    this.api.deletePart(p.id).subscribe({ next: () => this.loadParts() });
  }
}
