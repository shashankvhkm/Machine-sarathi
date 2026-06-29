import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-products',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>Products / Machines</h2>
        <button class="btn-primary" (click)="openForm()">+ Add Product</button>
      </div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-toolbar">
          <input type="text" [(ngModel)]="search" (input)="filterList()" placeholder="Search products..." class="search-input">
        </div>
        <table class="data-table">
          <thead>
            <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of filtered">
              <td><img [src]="p.thumbnail ? apiBase + p.thumbnail : ''" class="thumb" alt=""></td>
              <td><strong>{{ p.name }}</strong></td>
              <td>{{ p.category_name }}</td>
              <td>₹{{ p.price | number }}</td>
              <td><span [class.low]="p.stock < 5">{{ p.stock }}</span></td>
              <td><span class="badge" [class.active]="p.is_active" [class.inactive]="!p.is_active">{{ p.is_active ? 'Active' : 'Inactive' }}</span></td>
              <td class="actions">
                <button class="btn-icon edit" (click)="openForm(p)" title="Edit">✏️</button>
                <button class="btn-icon del" (click)="deleteProduct(p)" title="Delete">🗑️</button>
              </td>
            </tr>
            <tr *ngIf="filtered.length === 0"><td colspan="7" class="empty-row">No products found</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" *ngIf="showForm" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editing ? 'Edit Product' : 'Add New Product' }}</h3>
            <button class="close-btn" (click)="closeForm()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label>Product Name *</label>
                <input type="text" [(ngModel)]="form.name" placeholder="e.g. DDL Sewing Machine">
              </div>
              <div class="form-group">
                <label>Category *</label>
                <select [(ngModel)]="form.category_id">
                  <option value="">Select category</option>
                  <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea [(ngModel)]="form.description" rows="3" placeholder="Product description..."></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Price (₹) *</label>
                <input type="number" [(ngModel)]="form.price" placeholder="0">
              </div>
              <div class="form-group">
                <label>Stock *</label>
                <input type="number" [(ngModel)]="form.stock" placeholder="0">
              </div>
            </div>
            <div class="form-group">
              <label>Thumbnail Image</label>
              <input type="file" accept="image/*" (change)="onThumbnail($event)">
              <img *ngIf="thumbPreview" [src]="thumbPreview" class="img-preview" alt="">
            </div>
            <div class="form-group">
              <label>Additional Images</label>
              <input type="file" accept="image/*" multiple (change)="onImages($event)">
            </div>
            <div class="form-group">
              <label>Specifications (JSON)</label>
              <textarea [(ngModel)]="form.specifications" rows="3" placeholder='{"Motor":"1HP","Speed":"5000RPM"}'></textarea>
            </div>
            <div class="form-row">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="form.featured"> Featured Product
              </label>
              <label class="checkbox-label" *ngIf="editing">
                <input type="checkbox" [(ngModel)]="form.is_active"> Active
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeForm()">Cancel</button>
            <button class="btn-primary" (click)="save()" [disabled]="saving">
              {{ saving ? 'Saving...' : (editing ? 'Update' : 'Create') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .table-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden; }
    .table-toolbar { padding: 16px; border-bottom: 1px solid #1E1E1E; .search-input { padding: 10px 14px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; width: 280px; font-size: 14px; outline: none; &:focus { border-color: #2196F3; } } }
    .data-table { width: 100%; border-collapse: collapse; th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #1E1E1E; } td { padding: 12px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; } tr:last-child td { border: none; } tr:hover td { background: rgba(255,255,255,0.02); } .thumb { width: 44px; height: 44px; object-fit: cover; border-radius: 8px; background: #1A1A1A; } .low { color: #F44336; font-weight: 600; } .empty-row { text-align: center; color: #666; padding: 32px; } }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; &.active { background: rgba(76,175,80,0.15); color: #4CAF50; } &.inactive { background: rgba(244,67,54,0.15); color: #F44336; } }
    .actions { display: flex; gap: 6px; .btn-icon { background: transparent; border: 1px solid #2A2A2A; border-radius: 6px; padding: 5px 8px; cursor: pointer; font-size: 15px; transition: background 0.15s; &:hover { background: #1A1A1A; } } }
    .btn-primary { padding: 10px 20px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.6; cursor: not-allowed; } }
    .btn-secondary { padding: 10px 20px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 600px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 18px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 14px; } }
    .modal-body { padding: 20px 24px; overflow-y: auto; flex: 1; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #1E1E1E; display: flex; justify-content: flex-end; gap: 10px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 0; }
    .form-group { margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; font-weight: 500; } input[type=text], input[type=number], select, textarea { width: 100%; padding: 10px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; font-family: inherit; &:focus { border-color: #2196F3; } } textarea { resize: vertical; } select option { background: #1A1A1A; } }
    .img-preview { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; margin-top: 8px; }
    .checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; margin-bottom: 8px; input { width: auto; } }
  `]
})
export class ProductsPageComponent implements OnInit {
  products: any[] = []; filtered: any[] = []; categories: any[] = [];
  showForm = false; editing: any = null; saving = false; search = '';
  apiBase = environment.uploadsUrl;
  form: any = { name: '', description: '', category_id: '', price: 0, stock: 0, specifications: '{}', featured: false, is_active: true };
  thumbFile: File | null = null; imageFiles: File[] = []; thumbPreview = '';

  constructor(private api: AdminApiService) {}

  ngOnInit() { this.load(); this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data }); }

  load() {
    this.api.getProducts().subscribe({ next: (r: any) => { this.products = r.data; this.filtered = [...this.products]; } });
  }

  filterList() {
    const q = this.search.toLowerCase();
    this.filtered = q ? this.products.filter(p => p.name.toLowerCase().includes(q)) : [...this.products];
  }

  openForm(p?: any) {
    this.editing = p || null;
    if (p) {
      this.form = { name: p.name, description: p.description, category_id: p.category_id, price: p.price, stock: p.stock, specifications: JSON.stringify(p.specifications || {}), featured: p.featured, is_active: p.is_active };
      this.thumbPreview = p.thumbnail ? this.apiBase + p.thumbnail : '';
    } else {
      this.form = { name: '', description: '', category_id: '', price: 0, stock: 0, specifications: '{}', featured: false, is_active: true };
      this.thumbPreview = '';
    }
    this.thumbFile = null; this.imageFiles = [];
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  onThumbnail(e: any) {
    this.thumbFile = e.target.files[0];
    if (this.thumbFile) {
      const reader = new FileReader();
      reader.onload = (ev: any) => this.thumbPreview = ev.target.result;
      reader.readAsDataURL(this.thumbFile);
    }
  }

  onImages(e: any) { this.imageFiles = Array.from(e.target.files); }

  save() {
    this.saving = true;
    const fd = new FormData();
    Object.entries(this.form).forEach(([k, v]) => fd.append(k, v as string));
    if (this.thumbFile) fd.append('thumbnail', this.thumbFile);
    this.imageFiles.forEach(f => fd.append('images', f));

    const obs = this.editing ? this.api.updateProduct(this.editing.id, fd) : this.api.createProduct(fd);
    obs.subscribe({
      next: () => { this.saving = false; this.closeForm(); this.load(); },
      error: () => this.saving = false
    });
  }

  deleteProduct(p: any) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    this.api.deleteProduct(p.id).subscribe({ next: () => this.load() });
  }
}
