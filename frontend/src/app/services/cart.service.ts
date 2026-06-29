import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CartItem {
  item_type: 'product' | 'part';
  item_id: string;
  name: string;
  price: number;
  thumbnail?: string | null;
  quantity: number;
  stock?: number;
}

const STORAGE_KEY = 'ms_cart_items';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>(this.loadFromStorage());
  items$ = this.itemsSubject.asObservable();
  count$ = this.items$.pipe(map(items => items.reduce((sum, i) => sum + i.quantity, 0)));

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private persist(items: CartItem[]) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
    this.itemsSubject.next(items);
  }

  getItems(): CartItem[] {
    return this.itemsSubject.value;
  }

  addItem(item: Omit<CartItem, 'quantity'>, quantity: number = 1) {
    const items = [...this.itemsSubject.value];
    const idx = items.findIndex(i => i.item_type === item.item_type && i.item_id === item.item_id);
    if (idx > -1) {
      let newQty = items[idx].quantity + quantity;
      if (items[idx].stock != null) newQty = Math.min(newQty, items[idx].stock!);
      items[idx] = { ...items[idx], quantity: newQty };
    } else {
      let qty = quantity;
      if (item.stock != null) qty = Math.min(qty, item.stock);
      items.push({ ...item, quantity: qty < 1 ? 1 : qty });
    }
    this.persist(items);
  }

  updateQuantity(item_type: 'product' | 'part', item_id: string, quantity: number) {
    let items = [...this.itemsSubject.value];
    const idx = items.findIndex(i => i.item_type === item_type && i.item_id === item_id);
    if (idx === -1) return;
    if (quantity <= 0) {
      items = items.filter((_, i) => i !== idx);
    } else {
      let qty = quantity;
      if (items[idx].stock != null) qty = Math.min(qty, items[idx].stock!);
      items[idx] = { ...items[idx], quantity: qty };
    }
    this.persist(items);
  }

  removeItem(item_type: 'product' | 'part', item_id: string) {
    const items = this.itemsSubject.value.filter(i => !(i.item_type === item_type && i.item_id === item_id));
    this.persist(items);
  }

  clear() {
    this.persist([]);
  }

  isInCart(item_type: 'product' | 'part', item_id: string): boolean {
    return this.itemsSubject.value.some(i => i.item_type === item_type && i.item_id === item_id);
  }

  getCount(): number {
    return this.itemsSubject.value.reduce((sum, i) => sum + i.quantity, 0);
  }

  getSubtotal(): number {
    return this.itemsSubject.value.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  getShippingFee(): number {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 2000 ? 0 : 99;
  }

  getTotal(): number {
    return this.getSubtotal() + this.getShippingFee();
  }
}