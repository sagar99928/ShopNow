import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'https://localhost:7064/api/products';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getProducts(filters?: any): Observable<any> {
    let params = new HttpParams();
    if (filters?.category)
      params = params.set('category', filters.category);
    if (filters?.search)
      params = params.set('search', filters.search);
    if (filters?.minPrice)
      params = params.set('minPrice', filters.minPrice);
    if (filters?.maxPrice)
      params = params.set('maxPrice', filters.maxPrice);
    if (filters?.sort)
      params = params.set('sort', filters.sort);
    if (filters?.page)
      params = params.set('page', filters.page);
    if (filters?.pageSize)
      params = params.set('pageSize', filters.pageSize);

    return this.http.get<any>(this.apiUrl, { params });
  }

  getProduct(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categories`);
  }

  createProduct(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.authHeaders()
    });
  }

  updateProduct(id: number, data: any): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}`, data, {
      headers: this.authHeaders()
    });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.authHeaders()
    });
  }

  uploadImage(id: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(
      `${this.apiUrl}/${id}/upload-image`,
      formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${this.authService.getToken()}`
      })
    });
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`,
      'Content-Type': 'application/json'
    });
  }
}