import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';


@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {

  searchQuery = '';
  selectedCategory = 'All';
  showFilters = false;          // ✅ Already exists
  selectedSort = 'featured';
  minPrice = 0;
  maxPrice = 500;
  currentPage = 1;
  itemsPerPage = 9;
  totalProducts = 0;
  totalPages = 0;
  isLoading = false;

  categories: any[] = [];
  filteredProducts: any[] = [];
  cartItems: number[] = [];

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategory = params['category'];
      }
      this.loadProducts();
    });
  }

  loadCategories() {
    this.productService.getCategories().subscribe({
      next: (cats) => {
        this.categories = [
          { id: 0, name: 'All' },
          ...cats
        ];
      },
      error: () => {
        this.categories = [
          { id: 0, name: 'All' },
          { id: 1, name: 'Electronics' },
          { id: 2, name: 'Clothing' },
          { id: 3, name: 'Home & Garden' },
          { id: 4, name: 'Sports' }
        ];
      }
    });
  }

  loadProducts() {
    this.isLoading = true;

    const filters: any = {
      page: this.currentPage,
      pageSize: this.itemsPerPage,
      sort: this.selectedSort,
      maxPrice: this.maxPrice
    };

    if (this.selectedCategory !== 'All') {
      filters.category = this.selectedCategory;
    }

    if (this.searchQuery.trim()) {
      filters.search = this.searchQuery;
    }

    this.productService.getProducts(filters).subscribe({
      next: (res) => {
        this.filteredProducts = res.products;
        this.totalProducts = res.total;
        this.totalPages = res.totalPages;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  applyFilters() {
    this.currentPage = 1;
    this.loadProducts();
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.applyFilters();
  }

  // ✅ Added paginatedProducts getter
  get paginatedProducts(): any[] {
    return this.filteredProducts;
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages }, (_, i) => i + 1);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadProducts();
    }
  }

  setPage(page: number) {
    this.currentPage = page;
    this.loadProducts();
  }

  addToCart(product: any) {
  this.cartService.addItem(product);
  }

  isInCart(productId: number): boolean {
    return this.cartService.isInCart(productId);
  }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getDiscount(original: number, current: number): number {
    if (!original || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  }

  getCategoryCount(cat: string): number {
    if (cat === 'All') return this.totalProducts;
    return 0;
  }

  getImageUrl(imageUrl: string): string {
    if (!imageUrl || imageUrl === '/images/placeholder.jpg') {
      return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400';
    }
    if (imageUrl.startsWith('http')) return imageUrl;
    return `https://localhost:7064${imageUrl}`;
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedCategory = 'All';
    this.selectedSort = 'featured';
    this.minPrice = 0;
    this.maxPrice = 500;
    this.applyFilters();
  }

  setRatingFilter(rating: number) {
    this.applyFilters();
  }
}