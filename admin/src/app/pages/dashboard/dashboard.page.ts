import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <div class="stats-grid">
        <div class="stat-card blue">
          <div class="stat-icon">👥</div>
          <div class="stat-info"><p>Total Users</p><h2>{{ stats.totalUsers | number }}</h2></div>
        </div>
        <div class="stat-card green">
          <div class="stat-icon">⚙️</div>
          <div class="stat-info"><p>Products</p><h2>{{ stats.totalProducts | number }}</h2></div>
        </div>
        <div class="stat-card orange">
          <div class="stat-icon">📦</div>
          <div class="stat-info"><p>Orders</p><h2>{{ stats.totalOrders | number }}</h2></div>
        </div>
        <div class="stat-card purple">
          <div class="stat-icon">💰</div>
          <div class="stat-info"><p>Revenue</p><h2>₹{{ stats.totalRevenue | number }}</h2></div>
        </div>
      </div>

      <div class="section">
        <h2>Recent Orders</h2>
        <table class="data-table">
          <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            <tr *ngFor="let o of recentOrders">
              <td class="order-num">{{ o.order_number }}</td>
              <td>{{ o.full_name }}</td>
              <td>₹{{ o.total | number }}</td>
              <td><span class="badge" [class]="o.status">{{ o.status }}</span></td>
              <td>{{ o.created_at | date:'shortDate' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 28px; }
    .stat-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; padding: 20px; display: flex; align-items: center; gap: 16px; border-left: 4px solid;
      &.blue { border-left-color: #2196F3; .stat-icon { background: rgba(33,150,243,0.15); color: #2196F3; } }
      &.green { border-left-color: #4CAF50; .stat-icon { background: rgba(76,175,80,0.15); color: #4CAF50; } }
      &.orange { border-left-color: #FF9800; .stat-icon { background: rgba(255,152,0,0.15); color: #FF9800; } }
      &.purple { border-left-color: #9C27B0; .stat-icon { background: rgba(156,39,176,0.15); color: #9C27B0; } }
      .stat-icon { width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
      .stat-info { p { font-size: 13px; color: #9E9E9E; margin: 0 0 4px; } h2 { font-size: 26px; font-weight: 800; margin: 0; } }
    }
    .section { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; padding: 20px;
      h2 { font-size: 16px; font-weight: 700; margin: 0 0 16px; }
    }
    .data-table { width: 100%; border-collapse: collapse;
      th { text-align: left; padding: 10px 12px; color: #9E9E9E; font-size: 12px; font-weight: 600; border-bottom: 1px solid #1E1E1E; text-transform: uppercase; letter-spacing: 0.5px; }
      td { padding: 12px 12px; font-size: 14px; border-bottom: 1px solid #1A1A1A; }
      tr:last-child td { border: none; }
      .order-num { color: #2196F3; font-weight: 600; font-size: 13px; }
    }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
      &.pending { background: rgba(255,152,0,0.15); color: #FF9800; }
      &.confirmed, &.shipped { background: rgba(33,150,243,0.15); color: #2196F3; }
      &.delivered { background: rgba(76,175,80,0.15); color: #4CAF50; }
      &.cancelled { background: rgba(244,67,54,0.15); color: #F44336; }
    }
  `]
})
export class DashboardPageComponent implements OnInit {
  stats: any = { totalUsers: 0, totalProducts: 0, totalOrders: 0, totalRevenue: 0 };
  recentOrders: any[] = [];
  constructor(private api: AdminApiService) {}
  ngOnInit() {
    this.api.getDashboard().subscribe({ next: (r: any) => { this.stats = r.data.stats; this.recentOrders = r.data.recentOrders; } });
  }
}
