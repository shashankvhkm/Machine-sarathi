import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PaymentService } from '../../services/payment.service';

@Component({ selector: 'app-subscription', templateUrl: './subscription.page.html', styleUrls: ['./subscription.page.scss'] })
export class SubscriptionPage implements OnInit {
  plans: any[] = []; selectedPlan: any = null; currentSub: any = null; subscribing = false;

  constructor(private api: ApiService, private payment: PaymentService, private toast: ToastController) {}

  ngOnInit() {
    this.api.getPlans().subscribe({ next: (r: any) => { this.plans = r.data; if (this.plans.length) this.selectedPlan = this.plans.find(p => p.duration_months === 3) || this.plans[0]; } });
    this.api.getMySubscription().subscribe({ next: (r: any) => this.currentSub = r.data });
  }

  async subscribe() {
    if (!this.selectedPlan || this.subscribing) return;
    this.subscribing = true;

    try {
      const result = await this.payment.pay(this.selectedPlan.price, `${this.selectedPlan.name} subscription`);

      this.api.subscribe({
        plan_id: this.selectedPlan.id,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_signature: result.razorpay_signature
      }).subscribe({
        next: async (r: any) => {
          this.subscribing = false; this.currentSub = r.data;
          const t = await this.toast.create({ message: r.message || 'Subscribed!', duration: 3000, color: 'success', position: 'top' }); t.present();
        },
        error: async (err) => {
          this.subscribing = false;
          const t = await this.toast.create({ message: err.error?.message || 'Failed', duration: 2000, color: 'danger', position: 'top' }); t.present();
        }
      });
    } catch (err: any) {
      this.subscribing = false;
      if (err?.message !== 'cancelled') {
        const t = await this.toast.create({ message: 'Payment could not be completed', duration: 2500, color: 'danger', position: 'top' }); t.present();
      }
    }
  }
}