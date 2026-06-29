import { Component, OnInit } from '@angular/core';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-subscription-plans',
  template: `
    <div class="page">
      <div class="page-header"><h2>Subscription Plans</h2></div>
      <div class="plans-grid">
        <div class="plan-card" *ngFor="let plan of plans">
          <div class="plan-header">
            <h3>{{ plan.name }}</h3>
            <span class="badge" [class.active]="plan.is_active" [class.inactive]="!plan.is_active">{{ plan.is_active ? 'Active' : 'Inactive' }}</span>
          </div>
          <div class="plan-price">₹{{ plan.price }} <span>/ {{ plan.duration_months }} month{{ plan.duration_months > 1 ? 's' : '' }}</span></div>
          <p class="plan-desc">{{ plan.description }}</p>
          <ul class="features">
            <li *ngFor="let f of plan.features">✓ {{ f }}</li>
          </ul>
          <button class="btn-edit" (click)="openEdit(plan)">Edit Plan</button>
        </div>
      </div>

      <div class="modal-overlay" *ngIf="editing" (click)="closeEdit()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header"><h3>Edit Plan: {{ editing.name }}</h3><button class="close-btn" (click)="closeEdit()">✕</button></div>
          <div class="modal-body">
            <div class="form-group"><label>Name</label><input type="text" [(ngModel)]="form.name"></div>
            <div class="form-group"><label>Price (₹)</label><input type="number" [(ngModel)]="form.price"></div>
            <div class="form-group"><label>Description</label><textarea [(ngModel)]="form.description" rows="2"></textarea></div>
            <div class="form-group"><label>Features (one per line)</label><textarea [(ngModel)]="featuresText" rows="5" placeholder="Feature 1&#10;Feature 2"></textarea></div>
            <label class="checkbox-label"><input type="checkbox" [(ngModel)]="form.is_active"> Active</label>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeEdit()">Cancel</button>
            <button class="btn-primary" (click)="save()" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Changes' }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; h2 { font-size: 20px; font-weight: 700; } }
    .plans-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px,1fr)); gap: 16px; }
    .plan-card { background: #111; border: 1px solid #1E1E1E; border-radius: 14px; padding: 20px;
      .plan-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; h3 { font-size: 18px; font-weight: 700; } }
      .plan-price { font-size: 28px; font-weight: 800; color: #2196F3; margin-bottom: 8px; span { font-size: 14px; color: #9E9E9E; font-weight: 400; } }
      .plan-desc { color: #9E9E9E; font-size: 13px; margin: 0 0 14px; }
      .features { padding: 0 0 0 4px; margin: 0 0 16px; list-style: none; li { font-size: 13px; color: #ccc; padding: 4px 0; } }
      .btn-edit { width: 100%; padding: 10px; background: rgba(33,150,243,0.1); border: 1px solid rgba(33,150,243,0.3); border-radius: 8px; color: #2196F3; font-size: 14px; font-weight: 600; cursor: pointer; &:hover { background: rgba(33,150,243,0.2); } }
    }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; &.active { background: rgba(76,175,80,0.15); color: #4CAF50; } &.inactive { background: rgba(244,67,54,0.15); color: #F44336; } }
    .btn-primary { padding: 10px 20px; background: linear-gradient(135deg,#1565C0,#00BCD4); border: none; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; &:disabled { opacity: 0.6; } }
    .btn-secondary { padding: 10px 20px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; font-weight: 600; cursor: pointer; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #111; border: 1px solid #2A2A2A; border-radius: 16px; width: 480px; max-height: 80vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #1E1E1E; h3 { font-size: 18px; font-weight: 700; } .close-btn { background: #1A1A1A; border: 1px solid #2A2A2A; color: white; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; } }
    .modal-body { padding: 20px 24px; overflow-y: auto; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #1E1E1E; display: flex; justify-content: flex-end; gap: 10px; }
    .form-group { margin-bottom: 16px; label { display: block; font-size: 12px; color: #9E9E9E; margin-bottom: 6px; font-weight: 500; } input, textarea { width: 100%; padding: 10px 12px; background: #1A1A1A; border: 1px solid #2A2A2A; border-radius: 8px; color: white; font-size: 14px; outline: none; font-family: inherit; &:focus { border-color: #2196F3; } } textarea { resize: vertical; } }
    .checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; }
  `]
})
export class SubscriptionPlansPageComponent implements OnInit {
  plans: any[] = []; editing: any = null; saving = false;
  form: any = {}; featuresText = '';
  constructor(private api: AdminApiService) {}
  ngOnInit() { this.api.getSubscriptionPlans().subscribe({ next: (r: any) => this.plans = r.data }); }
  openEdit(plan: any) {
    this.editing = plan;
    this.form = { name: plan.name, price: plan.price, description: plan.description, is_active: plan.is_active };
    this.featuresText = (plan.features || []).join('\n');
  }
  closeEdit() { this.editing = null; }
  save() {
    this.saving = true;
    this.form.features = this.featuresText.split('\n').filter(f => f.trim());
    this.api.updateSubscriptionPlan(this.editing.id, this.form).subscribe({
      next: (r: any) => {
        this.saving = false;
        const idx = this.plans.findIndex(p => p.id === this.editing.id);
        if (idx >= 0) this.plans[idx] = r.data;
        this.closeEdit();
      },
      error: () => this.saving = false
    });
  }
}
