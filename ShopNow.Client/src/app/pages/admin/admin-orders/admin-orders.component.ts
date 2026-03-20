import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../../services/order.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.scss']
})
export class AdminOrdersComponent implements OnInit {

  orders: any[] = [];
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  selectedStatus = '';
  searchQuery = '';
  selectedOrder: any = null;

  statuses = [
    'All', 'Pending', 'Processing',
    'Shipped', 'Delivered', 'Cancelled'
  ];

  statusColors: { [key: string]: string } = {
    'Pending':    'pending',
    'Processing': 'processing',
    'Shipped':    'shipped',
    'Delivered':  'delivered',
    'Cancelled':  'cancelled'
  };

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.isLoading = true;
    const status = this.selectedStatus === 'All' ||
                   !this.selectedStatus
                   ? undefined : this.selectedStatus;

    this.orderService.getAllOrders(status).subscribe({
      next: (res) => {
        this.orders = res.orders ?? [];
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  get filteredOrders() {
    if (!this.searchQuery) return this.orders;
    const q = this.searchQuery.toLowerCase();
    return this.orders.filter(o =>
      o.id.toString().includes(q) ||
      o.status.toLowerCase().includes(q) ||
      o.shippingAddress?.toLowerCase().includes(q)
    );
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.loadOrders();
  }

  viewOrder(order: any) {
    this.selectedOrder = order;
  }

  closeOrder() {
    this.selectedOrder = null;
  }

  updateStatus(orderId: number, status: string) {
    this.orderService.updateOrderStatus(orderId, status)
      .subscribe({
        next: () => {
          this.successMessage = `Order #${orderId} updated to ${status}!`;
          setTimeout(() => this.successMessage = '', 3000);
          this.loadOrders();
          if (this.selectedOrder?.id === orderId) {
            this.selectedOrder.status = status;
          }
        },
        error: () => {
          this.errorMessage = 'Failed to update order status.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
  }

  getStatusClass(status: string): string {
    return this.statusColors[status] ?? 'pending';
  }

  getNextStatuses(currentStatus: string): string[] {
    const flow: { [key: string]: string[] } = {
      'Pending':    ['Processing', 'Cancelled'],
      'Processing': ['Shipped', 'Cancelled'],
      'Shipped':    ['Delivered'],
      'Delivered':  [],
      'Cancelled':  []
    };
    return flow[currentStatus] ?? [];
  }

  getOrderTotal(order: any): number {
    return order.totalAmount ?? 0;
  }

  getTotalRevenue(): number {
    return this.orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
  }

  getPendingCount(): number {
    return this.orders.filter(o => o.status === 'Pending').length;
  }

  getDeliveredCount(): number {
    return this.orders.filter(o => o.status === 'Delivered').length;
  }
}