import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { AddressesPage } from './addresses.page';
@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: AddressesPage }])],
  declarations: [AddressesPage]
})
export class AddressesPageModule {}