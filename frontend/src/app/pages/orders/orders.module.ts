import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { OrdersPage } from './orders.page';
@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: OrdersPage }])],
  declarations: [OrdersPage]
})
export class OrdersPageModule {}
