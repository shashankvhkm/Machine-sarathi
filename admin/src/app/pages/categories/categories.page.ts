import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss']
})
export class CategoriesPage implements OnInit {
  categories: any[] = [];
  loading = false;
  saving = false;
  showForm = false;
  editingId: string | null = null;
  apiBase = environment.apiUrl;
  uploadsBase = environment.uploadsUrl;

  form = { name: '', description: '' };
  imageFile: File | null = null;
  imagePreview: string = '';

  private get headers() {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('ms_token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  constructor(private http: HttpClient) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.http.get(`${this.apiBase}/categories`).subscribe({
      next: (r: any) => { this.categories = r.data || []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  openAdd() {
    this.editingId = null;
    this.form = { name: '', description: '' };
    this.imageFile = null;
    this.imagePreview = '';
    this.showForm = true;
  }

  openEdit(cat: any) {
    this.editingId = cat.id;
    this.form = { name: cat.name, description: cat.description || '' };
    this.imagePreview = cat.image ? this.uploadsBase + cat.image : '';
    this.imageFile = null;
    this.showForm = true;
  }

  onImagePick(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.imageFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => this.imagePreview = e.target.result;
    reader.readAsDataURL(file);
  }

  save() {
    if (!this.form.name.trim()) return;
    this.saving = true;

    const fd = new FormData();
    fd.append('name', this.form.name);
    fd.append('description', this.form.description);
    if (this.imageFile) fd.append('image', this.imageFile);

    const req = this.editingId
      ? this.http.put(`${this.apiBase}/categories/${this.editingId}`, fd, { headers: this.headers })
      : this.http.post(`${this.apiBase}/categories`, fd, { headers: this.headers });

    req.subscribe({
      next: () => { this.saving = false; this.showForm = false; this.load(); },
      error: (err) => { this.saving = false; alert(err?.error?.message || 'Error saving'); }
    });
  }

  delete(cat: any) {
    if (!confirm(`Delete "${cat.name}"? This will affect all products in this category.`)) return;
    this.http.delete(`${this.apiBase}/categories/${cat.id}`, { headers: this.headers }).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.message || 'Error deleting')
    });
  }

  cancel() { this.showForm = false; }
}