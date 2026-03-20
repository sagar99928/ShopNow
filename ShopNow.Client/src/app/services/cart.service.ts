import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
  category: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private cartKey = 'shopnow_cart';
  private cartSubject = new BehaviorSubject<CartItem[]>(
    this.loadCart()
  );

  cart$ = this.cartSubject.asObservable();

  // ── Load from localStorage ──────────────────
  private loadCart(): CartItem[] {
    try {
      const stored = localStorage.getItem(this.cartKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // ── Save to localStorage ────────────────────
  private saveCart(items: CartItem[]) {
    localStorage.setItem(this.cartKey, JSON.stringify(items));
    this.cartSubject.next(items);
  }

  // ── Get all items ───────────────────────────
  getItems(): CartItem[] {
    return this.cartSubject.value;
  }

  // ── Get item count ──────────────────────────
  getCount(): number {
    return this.cartSubject.value.reduce(
      (sum, item) => sum + item.quantity, 0
    );
  }

  // ── Add to cart ─────────────────────────────
  addItem(product: any, quantity = 1) {
    const items = [...this.cartSubject.value];
    const existing = items.find(i => i.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice || product.price,
        imageUrl: product.imageUrl || product.image || '',
        category: product.categoryName || product.category || '',
        quantity
      });
    }

    this.saveCart(items);
  }

  // ── Remove item ─────────────────────────────
  removeItem(productId: number) {
    const items = this.cartSubject.value
      .filter(i => i.id !== productId);
    this.saveCart(items);
  }

  // ── Update quantity ─────────────────────────
  updateQuantity(productId: number, quantity: number) {
    if (quantity < 1) {
      this.removeItem(productId);
      return;
    }
    const items = this.cartSubject.value.map(i =>
      i.id === productId ? { ...i, quantity } : i
    );
    this.saveCart(items);
  }

  // ── Clear cart ──────────────────────────────
  clearCart() {
    this.saveCart([]);
  }

  // ── Check if in cart ────────────────────────
  isInCart(productId: number): boolean {
    return this.cartSubject.value
      .some(i => i.id === productId);
  }

  // ── Get subtotal ────────────────────────────
  getSubtotal(): number {
    return this.cartSubject.value.reduce(
      (sum, i) => sum + (i.price * i.quantity), 0
    );
  }

  // ── Get total savings ───────────────────────
  getTotalSavings(): number {
    return this.cartSubject.value.reduce(
      (sum, i) => sum + (
        (i.originalPrice - i.price) * i.quantity
      ), 0
    );
  }
}