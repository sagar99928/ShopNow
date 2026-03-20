import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {

  cartItems: CartItem[] = [];
  promoCode = '';
  promoApplied = false;
  promoError = '';
  discount = 0;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
    });
  }

  increaseQty(item: CartItem) {
    this.cartService.updateQuantity(
      item.id, item.quantity + 1);
  }

  decreaseQty(item: CartItem) {
    this.cartService.updateQuantity(
      item.id, item.quantity - 1);
  }

  removeItem(id: number) {
    this.cartService.removeItem(id);
    if (this.cartItems.length === 0) {
      this.promoApplied = false;
      this.discount = 0;
    }
  }

  clearCart() {
    this.cartService.clearCart();
    this.promoApplied = false;
    this.discount = 0;
  }

  applyPromo() {
    const validCodes: { [key: string]: number } = {
      'SHOPNOW20': 20,
      'SAVE10': 10,
      'WELCOME15': 15
    };
    const code = this.promoCode.trim().toUpperCase();
    if (validCodes[code]) {
      this.discount = validCodes[code];
      this.promoApplied = true;
      this.promoError = '';
    } else {
      this.promoError = 'Invalid promo code. Try SHOPNOW20';
      this.promoApplied = false;
      this.discount = 0;
    }
  }

  removePromo() {
    this.promoCode = '';
    this.promoApplied = false;
    this.promoError = '';
    this.discount = 0;
  }

  get subtotal(): number {
    return this.cartService.getSubtotal();
  }

  get totalSavings(): number {
    return this.cartService.getTotalSavings();
  }

  get shipping(): number {
    return this.subtotal >= 50 ? 0 : 9.99;
  }

  get discountAmount(): number {
    return this.promoApplied
      ? (this.subtotal * this.discount / 100) : 0;
  }

  get total(): number {
    return this.subtotal + this.shipping - this.discountAmount;
  }

  get totalItems(): number {
    return this.cartService.getCount();
  }

  getItemTotal(item: CartItem): number {
    return item.price * item.quantity;
  }

  getDiscount(original: number, current: number): number {
    if (!original || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  }

  getImageUrl(imageUrl: string): string {
    if (!imageUrl || imageUrl === '/images/placeholder.jpg') {
      return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400';
    }
    if (imageUrl.startsWith('http')) return imageUrl;
    return `https://localhost:7064${imageUrl}`;
  }
}