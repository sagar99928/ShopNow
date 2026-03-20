import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { OrderService } from '../../../services/order.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  today = new Date();

  stats = {
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCategories: 4
  };

  recentOrders: any[] = [];
  isLoading = true;

  constructor(
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.productService.getProducts({ pageSize: 100 })
      .subscribe({
        next: (res) => {
          this.stats.totalProducts = res.total;
          this.isLoading = false;
        },
        error: () => { this.isLoading = false; }
      });

    this.orderService.getAllOrders().subscribe({
      next: (res) => {
        this.stats.totalOrders = res.total ?? 0;
        this.recentOrders = res.orders?.slice(0, 5) ?? [];
        this.stats.totalRevenue = res.orders?.reduce(
          (sum: number, o: any) => sum + o.totalAmount, 0) ?? 0;
      },
      error: () => {}
    });
  }
}