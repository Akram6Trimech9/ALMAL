import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  id:       string;
  name:     string;
  category: string;
  price:    number;
  size:     string;
  color:    string;
  icon:     string;
  image?:   string;   // ← add this
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {

  private _items  = signal<CartItem[]>([]);
  private _isOpen = signal(false);

  readonly items  = this._items.asReadonly();
  readonly isOpen = this._isOpen.asReadonly();

  readonly count = computed(() =>
    this._items().reduce((sum, i) => sum + i.quantity, 0)
  );

 readonly subtotal = computed(() =>
  this.items().reduce((sum, item) => sum + item.price * item.quantity, 0)
);

readonly shipping = computed(() => {
  const sub = this.subtotal();
  return sub === 0 ? 0 : 8; // e.g. free if cart is empty, else flat 8 TND
});

readonly total = computed(() => this.subtotal() + this.shipping());

  open():  void { this._isOpen.set(true);  document.body.style.overflow = 'hidden'; }
  close(): void { this._isOpen.set(false); document.body.style.overflow = ''; }

  addItem(payload: Omit<CartItem, 'quantity'>): void {
    this._items.update(items => {
      const existing = items.find(i =>
        i.id === payload.id && i.size === payload.size && i.color === payload.color
      );
      if (existing) {
        return items.map(i =>
          i.id === payload.id && i.size === payload.size && i.color === payload.color
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...items, { ...payload, quantity: 1 }];
    });
  }

  updateQuantity(id: string, size: string, color: string, delta: number): void {
    this._items.update(items =>
      items
        .map(i =>
          i.id === id && i.size === size && i.color === color
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter(i => i.quantity > 0)
    );
  }

  removeItem(id: string, size: string, color: string): void {
    this._items.update(items =>
      items.filter(i => !(i.id === id && i.size === size && i.color === color))
    );
  }

  clear(): void { this._items.set([]); }
  
}