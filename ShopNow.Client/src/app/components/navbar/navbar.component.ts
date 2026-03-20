import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  cartItemCount = 0;
  isLoggedIn = false;
  userName = '';
  isAdmin = false;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.userName = user?.firstName ?? '';
      this.isAdmin = user?.role === 'Admin';
    });

    // ← Live cart count
    this.cartService.cart$.subscribe(() => {
      this.cartItemCount = this.cartService.getCount();
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}