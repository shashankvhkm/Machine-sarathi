import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { SubscriptionPage } from './subscription.page';
@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: SubscriptionPage }])],
  declarations: [SubscriptionPage]
})
export class SubscriptionPageModule {}
