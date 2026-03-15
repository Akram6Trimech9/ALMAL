import {
  Component, Input, OnChanges, OnDestroy,
  ElementRef, AfterViewInit, HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SingleProduct } from '../../../../shared/singleProduct/singleProduct';
import { Product, ProductCategoryRef } from '../../../../core/interfaces/Product';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart';

@Component({
  selector: 'app-last-peaces',
  standalone: true,
  imports: [CommonModule, SingleProduct],
  templateUrl: './lastPeaces.html',
  styleUrl: './lastPeaces.css',
})
export class LastPeaces implements OnChanges, AfterViewInit, OnDestroy {

  @Input() products: Product[] = [];

  displayProducts: Product[] = [];

  /** Products split into groups of 3 — one group = one page */
  pages: Product[][] = [];

  currentPage = 0;

  // ── Modal ──
  quickViewOpen     = false;
  quickViewProduct: Product | null = null;

  private observer!: IntersectionObserver;
  private touchStartX = 0;

  constructor(
    private el: ElementRef,
    private productSvc: ProductService,
    private cart: CartService,
  ) {}

  ngOnChanges(): void {
    this.displayProducts = this.products
      .slice(0, 9)
      .map(p => this.toProduct(p));

    // Split into pages of 3
    this.pages = [];
    for (let i = 0; i < this.displayProducts.length; i += 3) {
      this.pages.push(this.displayProducts.slice(i, i + 3));
    }

    this.currentPage = 0;
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          this.observer.unobserve(e.target);
        }
      }),
      { threshold: 0.1 }
    );

    this.el.nativeElement
      .querySelectorAll('.reveal')
      .forEach((el: Element) => this.observer.observe(el));
  }

  ngOnDestroy(): void {
    if (this.observer) this.observer.disconnect();
  }

  // ── Navigation ──
  prev(): void {
    if (this.currentPage > 0) this.currentPage--;
  }

  next(): void {
    if (this.currentPage < this.pages.length - 1) this.currentPage++;
  }

  goTo(index: number): void {
    this.currentPage = index;
  }

  // ── Swipe support ──
  @HostListener('touchstart', ['$event'])
  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(e: TouchEvent): void {
    const diff = this.touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? this.next() : this.prev();
    }
  }

  // ── Modal ──
  onQuickView(product: Product): void {
    this.quickViewProduct = product;
    this.quickViewOpen    = true;
    document.body.style.overflow = 'hidden';
  }

  closeQuickView(): void {
    this.quickViewOpen    = false;
    this.quickViewProduct = null;
    document.body.style.overflow = '';
  }

  addQuickViewToCart(): void {
    if (!this.quickViewProduct) return;
    this.cart.addItem({
      id:       this.quickViewProduct.id,
      name:     this.quickViewProduct.name,
      category: this.getCategoryName(this.quickViewProduct.category),
      price:    this.quickViewProduct.price,
      size:     '',
      color:    this.quickViewProduct.colors?.[0] || '',
      icon:     this.quickViewProduct.icon,
      image:    this.quickViewProduct.image || '',
    });
    this.closeQuickView();
  }

  // ── Helpers ──
  getCategoryName(cat: ProductCategoryRef | string | undefined): string {
    if (!cat) return '';
    return typeof cat === 'object' ? cat.name : cat;
  }

  trackById(_: number, p: Product): string { return p.id; }

  private toProduct(p: Product): Product {
    const resolved = this.productSvc.resolveImageUrl(
      p.coverImage || p.images?.[0]?.url || ''
    );
    const category: ProductCategoryRef | string =
      typeof p.category === 'object' && p.category !== null
        ? p.category
        : { id: String(p.category ?? ''), name: '' };

    return {
      id:         p.id || p._id || '',
      _id:        p._id,
      name:       p.name,
      category,
      price:      p.price,
      oldPrice:   p.oldPrice,
      badge:      p.badge,
      badgeText:  p.badgeText,
      bgClass:    p.bgClass    || 'prod-bg-1',
      icon:       p.icon       || 'ri-shirt-line',
      colors:     p.colors     || [],
      delayClass: p.delayClass,
      images:     p.images     || [],
      coverImage: resolved,
      image:      resolved,
    };
  }
}