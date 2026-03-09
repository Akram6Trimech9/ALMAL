import { Component, signal, computed, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  iconActive: string;
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminLayout implements OnInit {

  /* ── State ── */
  sidebarOpen = signal(true);
  isMobile    = signal(false);
  currentPath = signal('');

  /* ── Navigation items ── */
  navItems: NavItem[] = [
    {
      path:       '/admin/',
      label:      'Tableau de bord',
      icon:       'ri-dashboard-line',
      iconActive: 'ri-dashboard-fill',
    },
    {
      path:       '/admin/produit',
      label:      'Produits',
      icon:       'ri-shirt-line',
      iconActive: 'ri-shirt-fill',
    },
    {
      path:       '/admin/collection',
      label:      'Collections',
      icon:       'ri-layout-grid-line',
      iconActive: 'ri-layout-grid-fill',
    },
    {
      path:       '/admin/orders',
      label:      'orders',
      icon:       'ri-shopping-bag-line',
      iconActive: 'ri-shopping-bag-fill',
    },
  ];

  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Track active route
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => this.currentPath.set(e.urlAfterRedirects));

    // Set initial path (for page reload)
    this.currentPath.set(this.router.url);

    // Detect initial viewport
    this.checkViewport();
  }

  /* ── Resize listener ── */
  @HostListener('window:resize')
  onResize(): void {
    this.checkViewport();
  }

  /* ── Helpers ── */
  private checkViewport(): void {
    const mobile = window.innerWidth < 1024;
    this.isMobile.set(mobile);

    if (mobile) {
      // On mobile the sidebar is a drawer — start closed
      this.sidebarOpen.set(false);
    } else {
      // On desktop restore open state
      this.sidebarOpen.set(true);
    }
  }

  isActive(path: string): boolean {
    return this.currentPath().startsWith(path);
  }

  /* ── Actions ── */
  toggle(): void {
    this.sidebarOpen.update(v => !v);
  }

  /** Close sidebar (used by overlay click and nav link click on mobile) */
  closeSidebar(): void {
    if (this.isMobile()) {
      this.sidebarOpen.set(false);
    }
  }

  /** Called when a nav link is clicked — closes drawer on mobile */
  onNavClick(): void {
    this.closeSidebar();
  }

  logout(): void {
    this.auth.logout();
  }
}