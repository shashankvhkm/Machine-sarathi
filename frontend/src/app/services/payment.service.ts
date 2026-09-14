import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

declare var Razorpay: any;

export interface PaymentResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  constructor(private api: ApiService, private auth: AuthService) {}

  private loadScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).Razorpay) return resolve();
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load payment gateway'));
      document.body.appendChild(script);
    });
  }

  pay(amountRupees: number, description: string): Promise<PaymentResult> {
    return new Promise((resolve, reject) => {
      this.loadScript().then(() => {
        this.api.createPaymentOrder(amountRupees).subscribe({
          next: (r: any) => {
            const order = r.data;

            // ← KEY FIX: reject immediately if keys aren't real
            if (!order.key_id || order.key_id === 'placeholder' || !order.key_id.startsWith('rzp_')) {
              reject(new Error('Razorpay keys not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env'));
              return;
            }

            const user = this.auth.getStoredUser();
            const options: any = {
              key: order.key_id,
              amount: order.amount,
              currency: order.currency,
              name: 'Stitching Machine Sarathi',
              description,
              order_id: order.order_id,
              prefill: {
                name: user?.full_name || '',
                email: user?.email || '',
                contact: user?.phone || ''
              },
              theme: { color: '#2874F0' },
              handler: (response: any) => {
                resolve({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                });
              },
              modal: { ondismiss: () => reject(new Error('cancelled')) }
            };

            const rzp = new Razorpay(options);
            rzp.on('payment.failed', () => reject(new Error('Payment failed')));
            rzp.open();
          },
          error: (err: any) => reject(new Error(err?.error?.message || 'Could not initiate payment'))
        });
      }).catch(reject);
    });
  }
}