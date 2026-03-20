import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  categories = [
    { name: 'Electronics', icon: 'fas fa-laptop',        color: '#667eea', bg: '#eef0ff' },
    { name: 'Clothing',    icon: 'fas fa-tshirt',         color: '#f093fb', bg: '#fdf0ff' },
    { name: 'Home & Garden', icon: 'fas fa-home',         color: '#4facfe', bg: '#f0f8ff' },
    { name: 'Sports',      icon: 'fas fa-football-ball',  color: '#43e97b', bg: '#f0fff4' }
  ];

  // Default products shown while API loads
  featuredProducts: any[] = [
    {
      id: 1,
      name: 'Wireless Headphones',
      price: 99.99,
      originalPrice: 149.99,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      category: 'Electronics',
      rating: 4.5,
      reviews: 128
    },
    {
      id: 2,
      name: 'Running Shoes',
      price: 79.99,
      originalPrice: 120.00,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
      category: 'Sports',
      rating: 4.8,
      reviews: 94
    },
    {
      id: 3,
      name: 'Smart Watch',
      price: 199.99,
      originalPrice: 299.99,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      category: 'Electronics',
      rating: 4.6,
      reviews: 210
    },
    {
      id: 4,
      name: 'Denim Jacket',
      price: 59.99,
      originalPrice: 89.99,
      image: 'https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=400',
      category: 'Clothing',
      rating: 4.3,
      reviews: 67
    },
    {
      id: 5,
      name: 'Coffee Maker',
      price: 49.99,
      originalPrice: 75.00,
      image: 'https://images.unsplash.com/photo-1520970014086-2208d157c9e2?w=400',
      category: 'Home & Garden',
      rating: 4.7,
      reviews: 156
    },
    {
      id: 6,
      name: 'Yoga Mat',
      price: 29.99,
      originalPrice: 45.00,
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
      category: 'Sports',
      rating: 4.4,
      reviews: 83
    }
  ];

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

  addToCart(product: any) {
  this.cartService.addItem(product);
  }

  isInCart(productId: number): boolean {
    return this.cartService.isInCart(productId);
  }

  ngOnInit() {
    this.loadFeaturedProducts();
  }

  loadFeaturedProducts() {
    this.productService.getProducts({
      pageSize: 6,
      sort: 'featured'
    }).subscribe({
      next: (res) => {
        // Only replace default products if API returns results
        if (res.products && res.products.length > 0) {
          this.featuredProducts = res.products.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice || p.price,
          image: this.getImageUrl(p.imageUrl),
          category: p.categoryName,
          rating: p.rating || 4.5,
          reviews: p.reviews || 0,
          isNew: p.isNew,           // ← Add this
          isFeatured: p.isFeatured  // ← Add this
          }));
        }
        // If API returns empty, default products stay shown
      },
      error: () => {
        // If API fails, default products stay shown
        console.log('Using default products');
      }
    });
  }

  getImageUrl(imageUrl: string): string {
    if (!imageUrl || imageUrl === '/images/placeholder.jpg') {
      return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400';
    }
    if (imageUrl.startsWith('http')) return imageUrl;
    return `https://localhost:7064${imageUrl}`;
  }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getDiscount(original: number, current: number): number {
    if (!original || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  }
}