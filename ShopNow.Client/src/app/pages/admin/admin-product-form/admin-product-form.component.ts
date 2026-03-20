import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-product-form.component.html',
  styleUrls: ['./admin-product-form.component.scss']
})
export class AdminProductFormComponent implements OnInit {

  isEditing = false;
  productId = 0;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  categories: any[] = [];

  form = {
    name: '',
    description: '',
    price: 0,
    originalPrice: 0,
    stock: 0,
    categoryId: 0,
    isNew: false,
    isFeatured: false
  };

  constructor(
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadCategories();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.productId = +id;
      this.loadProduct(this.productId);
    }
  }

  loadCategories() {
    this.productService.getCategories().subscribe({
      next: (cats) => { this.categories = cats; },
      error: () => {}
    });
  }

  loadProduct(id: number) {
    this.isLoading = true;
    this.productService.getProduct(id).subscribe({
      next: (p) => {
        this.form = {
          name: p.name,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice,
          stock: p.stock,
          categoryId: p.categoryId,
          isNew: p.isNew,
          isFeatured: p.isFeatured
        };
        this.imagePreview = this.getImageUrl(p.imageUrl);
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  saveProduct() {
    if (!this.form.name || !this.form.price || !this.form.categoryId) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    if (this.isEditing) {
      this.productService.updateProduct(this.productId, this.form)
        .subscribe({
          next: () => {
            if (this.selectedFile) {
              this.uploadImageAndRedirect(this.productId);
            } else {
              this.onSuccess('Product updated successfully!');
            }
          },
          error: () => {
            this.errorMessage = 'Failed to update product.';
            this.isSaving = false;
          }
        });
    } else {
      this.productService.createProduct(this.form).subscribe({
        next: (res) => {
          if (this.selectedFile && res.id) {
            this.uploadImageAndRedirect(res.id);
          } else {
            this.onSuccess('Product created successfully!');
          }
        },
        error: () => {
          this.errorMessage = 'Failed to create product.';
          this.isSaving = false;
        }
      });
    }
  }

  uploadImageAndRedirect(productId: number) {
    if (!this.selectedFile) return;
    this.productService.uploadImage(productId, this.selectedFile)
      .subscribe({
        next: () => this.onSuccess('Product saved with image!'),
        error: () => this.onSuccess('Saved! But image upload failed.')
      });
  }

  onSuccess(msg: string) {
    this.isSaving = false;
    this.router.navigate(['/admin/products'], {
      queryParams: { success: msg }
    });
  }

  cancel() {
    this.router.navigate(['/admin/products']);
  }
  getImageUrl(imageUrl: string): string {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http') || imageUrl.startsWith('data:')) {
    return imageUrl;
  }
  return `https://localhost:7064${imageUrl}`;
  }
}