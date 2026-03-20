import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private apiUrl = 'https://localhost:7064/api/orders';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  placeOrder(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.authHeaders()
    });
  }

  getMyOrders(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/my-orders`, {
      headers: this.authHeaders()
    });
  }

  getAllOrders(status?: string, page = 1): Observable<any> {
    let url = `${this.apiUrl}?page=${page}`;
    if (status) url += `&status=${status}`;
    return this.http.get(url, {
      headers: this.authHeaders()
    });
  }

  updateOrderStatus(id: number, status: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}/status`,
      JSON.stringify(status),
      { headers: this.authHeaders() }
    );
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`,
      'Content-Type': 'application/json'
    });
  }
}