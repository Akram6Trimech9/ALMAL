import { Component, Input, OnChanges, OnDestroy, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SingleProduct } from '../../../../shared/singleProduct/singleProduct';
import { Product, ProductCategoryRef } from '../../../../core/interfaces/Product';
import { ProductService } from '../../../../core/services/product.service';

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

  quickViewOpen     = false;
  quickViewProduct: Product | null = null;

  private observer!: IntersectionObserver;

  constructor(
    private el: ElementRef,
    private productSvc: ProductService,
  ) {}

  ngOnChanges(): void {
    // Map + limit to 6 whenever input changes
    this.displayProducts = this.products
      .slice(0, 6)
      .map(p => this.toProduct(p));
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

  getCategoryName(cat: ProductCategoryRef | string | undefined): string {
    if (!cat) return '';
    return typeof cat === 'object' ? cat.name : cat;
  }

  onQuickView(product: Product): void {
    this.quickViewProduct = product;
    this.quickViewOpen    = true;
    document.body.style.overflow = 'hidden';
  }

  closeQuickView(): void {
    this.quickViewOpen    = false;
    document.body.style.overflow = '';
  }

  trackById(_: number, p: Product): string { return p.id; }
}