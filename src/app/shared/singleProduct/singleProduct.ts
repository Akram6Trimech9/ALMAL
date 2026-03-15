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

  // Color palette mapping
  private readonly colorMap: Record<string, string> = {
    'Noir':        '#0a0a0a',
    'Blanc':       '#ffffff',
    'Ivoire':      '#f8f6f2',
    'Taupe':       '#b5a99a',
    'Charbon':     '#3a3530',
    'Beige':       '#d4c5a9',
    'Marine':      '#1a2744',
    'Bourgogne':   '#6b2737',
    'Camel':       '#c19a6b',
    'Sauge':       '#8a9e85',
    'Gris Clair':  '#b8b4aa',
    'Marron':      '#6b5d52',
    'Bordeaux':    '#8b3a3a',
    'Olive':       '#757d5e',
    'Rose Poudré': '#d4b5b5',
    'Bleu Canard': '#2d5f5f',
    'Crème':       '#f5f0e8',
    'Bois':        '#8b7355',
    // Legacy English names for backward compatibility
    'black':       '#0a0a0a',
    'white':       '#ffffff',
    'ivory':       '#f8f6f2',
    'taupe':       '#b5a99a',
    'charcoal':    '#3a3530',
    'beige':       '#d4c5a9',
    'navy':        '#1a2744',
    'burgundy':    '#6b2737',
    'camel':       '#c19a6b',
    'sage':        '#8a9e85',
  };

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

  getColorHex(colorName: string): string {
    return this.colorMap[colorName] || colorName;
  }
}
