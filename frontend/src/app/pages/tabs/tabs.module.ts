import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [{
  path: '',
  component: TabsPage,
  children: [
  { path: 'home', loadChildren: () => import('../home/home.module').then(m => m.HomePageModule) },
  { path: 'repair', loadChildren: () => import('../repair/repair.module').then(m => m.RepairPageModule) },
  { path: 'shop', loadChildren: () => import('../shop/shop.module').then(m => m.ShopPageModule) },
  { path: 'profile', loadChildren: () => import('../profile/profile.module').then(m => m.ProfilePageModule) },
  { path: 'category/:slug', loadChildren: () => import('../category-detail/category-detail.module').then(m => m.CategoryDetailPageModule) },
  { path: 'product/:id', loadChildren: () => import('../product/product.module').then(m => m.ProductPageModule) },
  { path: 'part/:id', loadChildren: () => import('../part-detail/part-detail.module').then(m => m.PartDetailPageModule) },
  { path: 'parts/:productId', loadChildren: () => import('../parts/parts.module').then(m => m.PartsPageModule) },
  { path: 'cart', loadChildren: () => import('../cart/cart.module').then(m => m.CartPageModule) },
  { path: 'orders', loadChildren: () => import('../orders/orders.module').then(m => m.OrdersPageModule) },
  { path: 'chat', loadChildren: () => import('../chat/chat.module').then(m => m.ChatPageModule) },
  { path: 'addresses', loadChildren: () => import('../addresses/addresses.module').then(m => m.AddressesPageModule) },
  { path: 'address-form', loadChildren: () => import('../address-form/address-form.module').then(m => m.AddressFormPageModule) },
  { path: 'address-form/:id', loadChildren: () => import('../address-form/address-form.module').then(m => m.AddressFormPageModule) },
  { path: 'language-select', loadChildren: () => import('../language-select/language-select.module').then(m => m.LanguageSelectPageModule) },
  { path: '', redirectTo: 'home', pathMatch: 'full' }
]
}];

@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes)],
  declarations: [TabsPage]
})
export class TabsPageModule {}