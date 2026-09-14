import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PaymentService } from '../../services/payment.service';
import { CartService, CartItem } from '../../services/cart.service';
import { environment } from '../../../environments/environment';
import { Location } from '@angular/common';

@Component({ selector: 'app-cart', templateUrl: './cart.page.html', styleUrls: ['./cart.page.scss'] })
export class CartPage implements OnInit {
  items: CartItem[] = [];
  addresses: any[] = [];
  selectedAddressId: string | null = null;
  apiBase = environment.uploadsUrl;
  placing = false;
  loadingAddresses = true;

  constructor(
    private cart: CartService,
    private api: ApiService,
    private payment: PaymentService,
    private router: Router,
    private toast: ToastController,
    private alert: AlertController,
    private location: Location,
  ) {}

  ngOnInit() {
    this.cart.items$.subscribe(items => this.items = items);
    this.loadAddresses();
  }
goBack() {
  this.location.back();
}
  loadAddresses() {
    this.loadingAddresses = true;
    this.api.getAddresses().subscribe({
      next: (r: any) => {
        this.addresses = r.data;
        const def = this.addresses.find(a => a.is_default) || this.addresses[0];
        this.selectedAddressId = def ? def.id : null;
        this.loadingAddresses = false;
      },
      error: () => this.loadingAddresses = false
    });
  }

  addNewAddress() {
    this.router.navigate(['/app/address-form']);
  }

  increase(item: CartItem) {
    this.cart.updateQuantity(item.item_type, item.item_id, item.quantity + 1);
  }

  decrease(item: CartItem) {
    this.cart.updateQuantity(item.item_type, item.item_id, item.quantity - 1);
  }

  remove(item: CartItem) {
    this.cart.removeItem(item.item_type, item.item_id);
  }

  get subtotal(): number {
    return this.cart.getSubtotal();
  }

  get shippingFee(): number {
    return this.cart.getShippingFee();
  }

  get total(): number {
    return this.cart.getTotal();
  }

  async placeOrder() {
    if (this.items.length === 0 || this.placing) return;

    if (!this.selectedAddressId) {
      const t = await this.toast.create({ message: 'Add a delivery address before checking out', duration: 2200, color: 'warning', position: 'top' });
      t.present();
      return;
    }

    const a = await this.alert.create({
      header: 'Confirm Order',
      message: `Pay ₹${this.total.toLocaleString()} for ${this.items.length} item(s) now?`,
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Pay Now', handler: () => this.startPayment() }
      ]
    });
    a.present();
  }

  private async startPayment() {
    this.placing = true;
    try {
      const result = await this.payment.pay(this.total, `Machine Sarathi order — ${this.items.length} item(s)`);

      this.api.createOrder({
        items: this.items.map(i => ({ item_type: i.item_type, item_id: i.item_id, quantity: i.quantity })),
        address_id: this.selectedAddressId,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_signature: result.razorpay_signature
      }).subscribe({
        next: async () => {
          this.placing = false;
          this.cart.clear();
          const t = await this.toast.create({ message: 'Order placed successfully!', duration: 2500, color: 'success', position: 'top' });
          t.present();
          this.router.navigate(['/app/orders']);
        },
        error: async (err) => {
          this.placing = false;
          const t = await this.toast.create({ message: err?.error?.message || 'Could not place order', duration: 2500, color: 'danger', position: 'top' });
          t.present();
        }
      });
    } catch (err: any) {
      this.placing = false;
      if (err?.message !== 'cancelled') {
        const t = await this.toast.create({ message: 'Payment could not be completed', duration: 2500, color: 'danger', position: 'top' });
        t.present();
      }
    }
  }
}