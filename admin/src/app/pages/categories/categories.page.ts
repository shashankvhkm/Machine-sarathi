import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-categories',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>Categories</h2>
        <button class="btn-primary" (click)="openForm()">+ Add Category</button>
      </div>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th>Image</th><th>Name</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let c of categories">
              <td><img [src]="c.image ? apiBase + c.image : ''" class="thumb" alt=""></td>
              <td><strong>{{ c.name }}</strong></td>
              <td class="actions">
                <button class="btn-icon edit" (click)="openForm(c)">✏️ Edit</button>
                <button class="btn-icon del" (click)="deleteCategory(c)">🗑️ Delete</button>
              </td>
            </tr>
            <tr *ngIf="categories.length === 0"><td colspan="3" class="empty-row">No categories yet</td></tr>
          </tbody>
        </table>
      </div>

      <div class="modal-overlay" *ngIf="showForm" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editing ? 'Edit Category' : 'Add New Category' }}</h3>
            <button class="close-btn" (click)="closeForm()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Category Name *</label>
              <input type="text" [(ngModel)]="name" placeholder="e.g. Overlock Machines">
            </div>
            <div class="form-group">
              <label>Category Image</label>
              <input type="file" accept="image/*" (change)="onImage($event)">
              <img *ngIf="preview" [src]="preview" class="img-preview" alt="">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeForm()">Cancel</button>
            <button class="btn-primary" (click)="save()" [disabled]="saving || !name">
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
    .data-table { width: 100%; border-collapse: collapse; th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; border-bottom: 1px solid #1E1E1E; } td { padding: 12px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; } tr:last-child td { border: none; } .thumb { width: 44px; height: 44px; object-fit: cover; border-radius: 8px; background: #1A1A1A; } .empty-row { text-align: center; color: #666; padding: 32px; } }
    .actions { display: flex; gap: 6px; }
    .btn-icon { background: transparent; border: 1px solid #2A2A2A; border-radius: 6px; padding: 5px 10px; cursor: pointer; color: white; font-size: 13px; &:hover { background: #1A1A1A; } }
    .btn-primary { padding: 10px 20px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.6; } }
    .btn-secondary { padding: 10px 20px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 420px; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 16px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; } }
    .modal-body { padding: 20px 24px; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #1E1E1E; display: flex; justify-content: flex-end; gap: 10px; }
    .form-group { margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; } input[type=text] { width: 100%; padding: 10px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; &:focus { border-color: #2196F3; } } }
    .img-preview { width: 100px; height: 100px; object-fit: cover; border-radius: 8px; margin-top: 8px; }
  `]
})
export class CategoriesPageComponent implements OnInit {
  categories: any[] = [];
  showForm = false; editing: any = null; saving = false;
  apiBase = environment.uploadsUrl;
  name = ''; imageFile: File | null = null; preview = '';

  constructor(private api: AdminApiService) {}

  ngOnInit() { this.load(); }

  load() { this.api.getCategories().subscribe({ next: (r: any) => this.categories = r.data }); }

  openForm(c?: any) {
    this.editing = c || null;
    this.name = c ? c.name : '';
    this.preview = c?.image ? this.apiBase + c.image : '';
    this.imageFile = null;
    this.showForm = true;
  }

  closeForm() { this.showForm = false; }

  onImage(e: any) {
    this.imageFile = e.target.files[0];
    if (this.imageFile) {
      const reader = new FileReader();
      reader.onload = (ev: any) => this.preview = ev.target.result;
      reader.readAsDataURL(this.imageFile);
    }
  }

  save() {
  this.saving = true;
  const fd = new FormData();
  fd.append('name', this.name);
  if (this.imageFile) fd.append('image', this.imageFile);

  const obs = this.editing ? this.api.updateCategory(this.editing.id, fd) : this.api.createCategory(fd);
  obs.subscribe({
    next: () => { this.saving = false; this.closeForm(); this.load(); },
    error: (err) => {
      this.saving = false;
      alert(err.error?.message || 'Failed to save category');
    }
  });
}   
  deleteCategory(c: any) {
  if (!confirm(`Delete "${c.name}"?`)) return;
  this.api.deleteCategory(c.id).subscribe({
    next: () => this.load(),
    error: (err) => alert(err.error?.message || 'Failed to delete category')
    });
  }
}