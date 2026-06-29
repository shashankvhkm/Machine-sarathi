import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';

@Component({ selector: 'app-orders', templateUrl: './orders.page.html', styleUrls: ['./orders.page.scss'] })
export class OrdersPage implements OnInit {
  orders: any[] = [];
  loading = false;
  apiBase = environment.uploadsUrl;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.api.getMyOrders().subscribe({
      next: (r: any) => { this.orders = r.data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  doRefresh(event: any) {
    this.loadOrders();
    setTimeout(() => event.target.complete(), 800);
  }
}
