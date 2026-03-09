// src/app/core/services/ui-state.service.ts
import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiStateService {

  // ── Signals ──
  readonly menuOpen      = signal(false);
  readonly searchOpen    = signal(false);
  readonly cartOpen      = signal(false);
  readonly quickViewOpen = signal(false);
  readonly navScrolled   = signal(false);

  readonly quickViewProduct = signal<{ name: string; price: string } | null>(null);

  // ── Any overlay open? lock body scroll ──
  readonly anyOverlayOpen = computed(() =>
    this.menuOpen() || this.searchOpen() || this.cartOpen() || this.quickViewOpen()
  );

  // ── Mobile Menu ──
  toggleMenu()  { this.menuOpen.update(v => !v);  this.syncBodyScroll(); }
  closeMenu()   { this.menuOpen.set(false);        this.syncBodyScroll(); }

  // ── Search ──
  openSearch()  { this.searchOpen.set(true);  this.syncBodyScroll(); }
  closeSearch() { this.searchOpen.set(false); this.syncBodyScroll(); }

  // ── Cart ──
  openCart()    { this.cartOpen.set(true);  this.syncBodyScroll(); }
  closeCart()   { this.cartOpen.set(false); this.syncBodyScroll(); }

  // ── Quick View ──
  openQuickView(name: string, price: string) {
    this.quickViewProduct.set({ name, price });
    this.quickViewOpen.set(true);
    this.syncBodyScroll();
  }
  closeQuickView() {
    this.quickViewOpen.set(false);
    this.quickViewProduct.set(null);
    this.syncBodyScroll();
  }

  // ── Navbar scroll ──
  setScrolled(v: boolean) { this.navScrolled.set(v); }

  // ── Body scroll lock ──
  private syncBodyScroll() {
    document.body.style.overflow = this.anyOverlayOpen() ? 'hidden' : '';
  }
}