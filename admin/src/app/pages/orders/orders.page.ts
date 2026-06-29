import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-orders',
  template: `
    <div class="page">
      <div class="page-header"><h2>Orders</h2></div>
      <div class="filter-bar">
        <select [(ngModel)]="statusFilter" (change)="filterOrders()">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let o of filtered">
              <td class="order-num">{{ o.order_number }}</td>
              <td><strong>{{ o.full_name }}</strong><br><small class="muted">{{ o.email }}</small></td>
              <td>{{ o.items?.length || 0 }} item(s)</td>
              <td>₹{{ o.total | number }}</td>
              <td>
                <select class="status-select" [(ngModel)]="o.status" (change)="updateStatus(o)">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
              <td>
                <select class="status-select" [(ngModel)]="o.payment_status" (change)="updateStatus(o)">
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </td>
              <td class="muted">{{ o.created_at | date:'shortDate' }}</td>
              <td><button class="btn-icon" (click)="viewOrder(o)">👁️</button></td>
            </tr>
            <tr *ngIf="filtered.length === 0"><td colspan="8" class="empty-row">No orders found</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Order detail modal -->
      <div class="modal-overlay" *ngIf="selectedOrder" (click)="selectedOrder = null">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Order {{ selectedOrder.order_number }}</h3>
            <button class="close-btn" (click)="selectedOrder = null">✕</button>
          </div>
          <div class="modal-body">
            <div class="detail-row"><span>Customer:</span><strong>{{ selectedOrder.full_name }} ({{ selectedOrder.email }})</strong></div>
            <div class="detail-row"><span>Status:</span><strong>{{ selectedOrder.status | titlecase }}</strong></div>
            <div class="detail-row"><span>Payment:</span><strong>{{ selectedOrder.payment_status | titlecase }}</strong></div>
            <div class="detail-row"><span>Total:</span><strong>₹{{ selectedOrder.total | number }}</strong></div>
            <div class="detail-row"><span>Shipping:</span><strong>₹{{ selectedOrder.shipping_fee | number }}</strong></div>
            <h4 style="margin:16px 0 10px">Items</h4>
            <div class="order-item" *ngFor="let item of selectedOrder.items">
              <div><strong>{{ item.name }}</strong><br><small class="muted">{{ item.item_type | titlecase }} × {{ item.quantity }}</small></div>
              <span>₹{{ (item.price * item.quantity) | number }}</span>
            </div>
            <div *ngIf="selectedOrder.shipping_address" class="shipping-addr">
              <h4>Shipping Address</h4>
              <pre>{{ selectedOrder.shipping_address | json }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .filter-bar { margin-bottom: 16px; select { padding: 8px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; } }
    .table-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; th { padding: 12px 16px; text-align: left; color: #9E9E9E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #1E1E1E; } td { padding: 10px 16px; font-size: 14px; border-bottom: 1px solid #1A1A1A; vertical-align: middle; } tr:last-child td { border: none; } .order-num { color: #2196F3; font-weight: 700; font-size: 13px; } .muted { color: #666; font-size: 12px; } .empty-row { text-align: center; color: #666; padding: 32px; } }
    .status-select { padding: 5px 8px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 6px; color: white; font-size: 12px; outline: none; cursor: pointer; }
    .btn-icon { background: transparent; border: 1px solid #2A2A2A; border-radius: 6px; padding: 5px 8px; cursor: pointer; font-size: 15px; &:hover { background: #1A1A1A; } }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 520px; max-height: 80vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 18px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; } }
    .modal-body { padding: 20px 24px; overflow-y: auto; }
    .detail-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #1A1A1A; span { color: #9E9E9E; font-size: 13px; } strong { font-size: 14px; } }
    .order-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #1A1A1A; strong { font-size: 14px; } span { color: #2196F3; font-weight: 700; } }
    .shipping-addr { margin-top: 16px; h4 { margin-bottom: 8px; } pre { background: #1A1A1A; border-radius: 8px; padding: 12px; font-size: 12px; color: #9E9E9E; white-space: pre-wrap; } }
  `]
})
export class OrdersPageComponent implements OnInit {
  orders: any[] = []; filtered: any[] = []; statusFilter = ''; selectedOrder: any = null;
  constructor(private api: AdminApiService) {}
  ngOnInit() { this.api.getOrders().subscribe({ next: (r: any) => { this.orders = r.data; this.filtered = [...this.orders]; } }); }
  filterOrders() { this.filtered = this.statusFilter ? this.orders.filter(o => o.status === this.statusFilter) : [...this.orders]; }
  updateStatus(o: any) { this.api.updateOrderStatus(o.id, { status: o.status, payment_status: o.payment_status }).subscribe(); }
  viewOrder(o: any) { this.selectedOrder = o; }
}
