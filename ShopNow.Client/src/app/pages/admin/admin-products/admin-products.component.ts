import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.scss']
})
export class AdminProductsComponent implements OnInit {

  products: any[] = [];
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  searchQuery = '';

  constructor(
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadProducts();
    // Check for success message from add/edit page
    this.route.queryParams.subscribe(params => {
      if (params['success']) {
        this.successMessage = params['success'];
        setTimeout(() => this.successMessage = '', 4000);
      }
    });
  }

  loadProducts() {
    this.isLoading = true;
    this.productService.getProducts({ pageSize: 100 })
      .subscribe({
        next: (res) => {
          this.products = res.products;
          this.isLoading = false;
        },
        error: () => { this.isLoading = false; }
      });
  }

  get filteredProducts() {
    if (!this.searchQuery) return this.products;
    return this.products.filter(p =>
      p.name.toLowerCase().includes(
        this.searchQuery.toLowerCase())
    );
  }

  goToAdd() {
    this.router.navigate(['/admin/products/add']);
  }

  goToEdit(productId: number) {
    this.router.navigate(['/admin/products/edit', productId]);
  }

  getImageUrl(imageUrl: string): string {
  if (!imageUrl || imageUrl === '/images/placeholder.jpg') {
    return 'https://via.placeholder.com/300x200?text=No+Image';
  }
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }
  return `https://localhost:7064${imageUrl}`;
  }

  deleteProduct(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`))
      return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.successMessage = `"${name}" deleted successfully!`;
        setTimeout(() => this.successMessage = '', 4000);
        this.loadProducts();
      },
      error: () => {
        this.errorMessage = 'Failed to delete product.';
      }
    });
  }

  getDiscount(original: number, current: number): number {
    if (!original || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  }
}