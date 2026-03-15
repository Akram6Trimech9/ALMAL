import {
  Component, Input, Output, EventEmitter,
  inject, AfterViewInit, ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Product, ProductCategoryRef } from '../../core/interfaces/Product';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-single-product',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './singleProduct.html',
  styleUrl: './singleProduct.css',
})
export class SingleProduct implements AfterViewInit {

  @Input() product!: Product;
  @Output() quickView = new EventEmitter<Product>();

  private cart   = inject(CartService);
  private el     = inject(ElementRef);
  private router = inject(Router);

  selectedSize  = '36';
  selectedColor = '';
  wishlisted    = false;
  justAdded     = false;

  get categoryName(): string {
    if (!this.product?.category) return '';
    return typeof this.product.category === 'object'
      ? (this.product.category as ProductCategoryRef).name
      : this.product.category;
  }

  get displayImage(): string {
    return this.product?.image || this.product?.coverImage || '';
  }

  ngAfterViewInit(): void {
    const card = this.el.nativeElement.querySelector('.product-card');
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight + 100) {
      card.classList.add('visible');
    } else {
      const observer = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
          }
        }),
        { threshold: 0, rootMargin: '100px' }
      );
      observer.observe(card);
    }
  }

  goToProduct(): void {
    this.router.navigate(['/product', this.product.id]);
  }

  onQuickView(): void {
    this.quickView.emit(this.product);
  }

  toggleWishlist(): void {
    this.wishlisted = !this.wishlisted;
  }

  addToCart(): void {
    if (this.justAdded) return;

    this.cart.addItem({
      id:       this.product.id,
      name:     this.product.name,
      category: this.categoryName,
      price:    this.product.price,
      size:     this.selectedSize,
      color:    this.selectedColor || this.product.colors?.[0] || '',
      icon:     this.product.icon,
      image:    this.displayImage,
    });

    // Brief "Added" feedback, then reset
    this.justAdded = true;
    setTimeout(() => this.justAdded = false, 1400);
  }
}