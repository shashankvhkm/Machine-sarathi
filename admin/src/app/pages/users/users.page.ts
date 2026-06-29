import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-users',
  template: `
    <div class="page">
      <div class="page-header"><h2>Users ({{ users.length }})</h2></div>
      <div class="table-card">
        <div class="toolbar"><input type="text" [(ngModel)]="search" (input)="filter()" placeholder="Search by name or email..." class="search-input"></div>
        <table class="data-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Verified</th><th>Joined</th></tr></thead>
          <tbody>
            <tr *ngFor="let u of filtered">
              <td><strong>{{ u.full_name }}</strong></td>
              <td class="muted">{{ u.email }}</td>
              <td class="muted">{{ u.phone || '—' }}</td>
              <td><span class="badge" [class.admin]="u.role === 'admin'" [class.user]="u.role === 'user'">{{ u.role }}</span></td>
              <td><span class="verified" [class.yes]="u.is_verified">{{ u.is_verified ? '✓ Yes' : '✗ No' }}</span></td>
              <td class="muted">{{ u.created_at | date:'shortDate' }}</td>
            </tr>
            <tr *ngIf="filtered.length === 0"><td colspan="6" class="empty-row">No users found</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .table-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden; }
    .toolbar { padding: 16px; border-bottom: 1px solid #1E1E1E; .search-input { padding: 10px 14px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; width: 300px; font-size: 14px; outline: none; } }
    .data-table { width: 100%; border-collapse: collapse; th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #1E1E1E; } td { padding: 12px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; } tr:last-child td { border: none; } .muted { color: #9E9E9E; font-size: 13px; } .empty-row { text-align: center; color: #666; padding: 32px; } }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; &.admin { background: rgba(255,152,0,0.15); color: #FF9800; } &.user { background: rgba(33,150,243,0.15); color: #2196F3; } }
    .verified { font-size: 12px; font-weight: 600; color: #F44336; &.yes { color: #4CAF50; } }
  `]
})
export class UsersPageComponent implements OnInit {
  users: any[] = []; filtered: any[] = []; search = '';
  constructor(private api: AdminApiService) {}
  ngOnInit() { this.api.getUsers().subscribe({ next: (r: any) => { this.users = r.data; this.filtered = [...this.users]; } }); }
  filter() { const q = this.search.toLowerCase(); this.filtered = q ? this.users.filter(u => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) : [...this.users]; }
}
