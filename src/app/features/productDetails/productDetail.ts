import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart';
import { Product } from '../../core/interfaces/Product';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './productDetail.html',
  styleUrl:    './productDetails.css',
})
export class ProductDetails implements OnInit {

  product       = signal<Product | null>(null);
  loading       = signal(true);
  activeImage   = signal<string>('');
  selectedColor = signal<string>('');
  selectedSize  = signal<string>('36');
  quantity      = signal(1);
  added         = signal(false);

  readonly sizes = ['34', '36', '38', '40', '42', '44'];

  constructor(
    private route:      ActivatedRoute,
    private productSvc: ProductService,
    private cart:       CartService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.productSvc.getById(id).subscribe({
      next: p => {
        this.product.set(p);

        // Set initial image: try first color's linked image, fall back to cover
        const firstColor  = p.colors?.[0] || '';
        const linkedImage = firstColor && p.colorImages?.[firstColor]
          ? this.productSvc.resolveImageUrl(p.colorImages[firstColor])
          : '';

        this.activeImage.set(
          linkedImage ||
          this.productSvc.resolveImageUrl(p.coverImage || p.images?.[0]?.url || '')
        );
        this.selectedColor.set(firstColor);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Called when user clicks a color dot — swap main image if a linked image exists */
  selectColor(color: string): void {
    this.selectedColor.set(color);

    const p = this.product();
    if (!p) return;

    const linked = p.colorImages?.[color];
    if (linked) {
      this.activeImage.set(this.productSvc.resolveImageUrl(linked));
    }
    // If no linked image, keep current main image (don't reset to cover)
  }

  setImage(url: string): void {
    this.activeImage.set(this.productSvc.resolveImageUrl(url));
  }

  resolveUrl(url: string): string {
    return this.productSvc.resolveImageUrl(url);
  }

  colorStyle(c: string): string {
    const map: Record<string, string> = {
      black: '#0a0a0a', white: '#ffffff', ivory: '#f8f6f2',
      taupe: '#b5a99a', charcoal: '#3a3530', beige: '#d4c5a9',
      navy: '#1a2744', burgundy: '#6b2737', camel: '#c19a6b', sage: '#8a9e85',
    };
    return map[c] ?? c;
  }

  /** Whether this color has a dedicated linked image */
  hasLinkedImage(color: string): boolean {
    return !!this.product()?.colorImages?.[color];
  }

  get categoryName(): string {
    const cat = this.product()?.category;
    if (!cat) return '';
    return typeof cat === 'object' ? cat.name : cat;
  }

  increment(): void { this.quantity.update(q => q + 1); }
  decrement(): void { this.quantity.update(q => Math.max(1, q - 1)); }

  addToCart(): void {
    const p = this.product();
    if (!p) return;
    this.cart.addItem({
      id:       p.id,
      name:     p.name,
      category: this.categoryName,
      price:    p.price,
      size:     this.selectedSize(),
      color:    this.selectedColor(),
      icon:     p.icon,
      image:    this.activeImage(),
    });
    this.added.set(true);
    setTimeout(() => this.added.set(false), 2000);
  }
}