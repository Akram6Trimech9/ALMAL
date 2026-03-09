import {
  ChangeDetectionStrategy, Component,
  HostListener, inject
} from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  readonly cart = inject(CartService);
  private  router = inject(Router);

  menuOpen    = false;
  searchOpen  = false;
  navScrolled = false;

  @HostListener('window:scroll')
  onScroll() { this.navScrolled = window.scrollY > 60; }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    document.body.style.overflow = this.menuOpen ? 'hidden' : '';
  }

  closeMenu():   void { this.menuOpen   = false; document.body.style.overflow = ''; }
  openSearch():  void { this.searchOpen = true;  document.body.style.overflow = 'hidden'; }
  closeSearch(): void { this.searchOpen = false; document.body.style.overflow = ''; }

  goToCheckout(): void {
    this.cart.close();
    this.router.navigate(['/commander']);
  }
}