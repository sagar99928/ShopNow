export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
  stock: number;
  categoryId: number;
  categoryName: string;
  rating: number;
  reviews: number;
  isNew: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  productCount: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}