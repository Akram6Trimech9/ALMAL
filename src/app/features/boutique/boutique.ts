import {
  Component, AfterViewInit, OnInit,
  OnDestroy, ElementRef, signal, computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product, ProductFilter } from '../../core/interfaces/Product';
import { ProductService } from '../../core/services/product.service';
import { SingleProduct } from '../../shared/singleProduct/singleProduct';

type Filter = ProductFilter;

@Component({
  selector: 'app-boutique',
  standalone: true,
  imports: [CommonModule, SingleProduct],
  templateUrl: './boutique.html',
  styleUrl: './boutique.css',
})
export class Boutique implements OnInit, AfterViewInit, OnDestroy {

  private observer!: IntersectionObserver;

  constructor(
    private el: ElementRef,
    private productSvc: ProductService
  ) {}

  // ── State ──────────────────────────────────────────────────────────────────
  readonly activeFilter = signal<Filter>('all');
  readonly allProducts  = signal<Product[]>([]);
  readonly loading      = signal(true);
  readonly hasError     = signal(false);   // ← renamed from error

  readonly filters: { key: Filter; label: string }[] = [
    { key: 'all',       label: 'Tout'      },
    { key: 'femme',     label: 'Femme'     },
    { key: 'mouhajaba', label: 'Mouhajaba' },
    { key: 'kids',      label: 'Enfant'    },
  ];

  // ── Derived ────────────────────────────────────────────────────────────────
  readonly filteredProducts = computed(() => {
    const f    = this.activeFilter();
    const list = this.allProducts();
    if (f === 'all') return list;

    return list.filter(p => {
      const cat = this.getCategoryName(p).toLowerCase();
      if (f === 'femme')     return cat.includes('femme')   || cat.includes('robe')  || cat.includes('jupe')
                                 || cat.includes('veste')   || cat.includes('haut')  || cat.includes('manteau')
                                 || cat.includes('pantalon')|| cat.includes('blazer')|| cat.includes('top');
      if (f === 'mouhajaba') return cat.includes('abaya')   || cat.includes('hijab') || cat.includes('kimono')
                                 || cat.includes('modest')  || cat.includes('cape');
      if (f === 'kids')      return cat.includes('enfant')  || cat.includes('kid');
      return true;
    });
  });

  countFor(key: Filter): number {
    if (key === 'all') return this.allProducts().length;
    const f = this.activeFilter();
    if (f === key) return this.filteredProducts().length;
    // count for inactive tab — recompute on the fly
    const list = this.allProducts();
    return list.filter(p => {
      const cat = this.getCategoryName(p).toLowerCase();
      if (key === 'femme')     return cat.includes('femme')   || cat.includes('robe')  || cat.includes('jupe')
                                   || cat.includes('veste')   || cat.includes('haut')  || cat.includes('manteau')
                                   || cat.includes('pantalon')|| cat.includes('blazer')|| cat.includes('top');
      if (key === 'mouhajaba') return cat.includes('abaya')   || cat.includes('hijab') || cat.includes('kimono')
                                   || cat.includes('modest')  || cat.includes('cape');
      if (key === 'kids')      return cat.includes('enfant')  || cat.includes('kid');
      return true;
    }).length;
  }

  // ── Quick view ─────────────────────────────────────────────────────────────
  quickViewOpen    = false;
  quickViewProduct: Product | null = null;

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loading.set(true);
    this.hasError.set(false);

    this.productSvc.getAll().subscribe({
      next: (data: Product[]) => {
        this.allProducts.set(data.map(p => this.normalize(p)));
        this.loading.set(false);
        setTimeout(() => this.observeReveal(), 50);
      },
      error: () => {
        this.loading.set(false);
        this.hasError.set(true);
      },
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.observeReveal(), 100);
  }

  ngOnDestroy(): void {
    if (this.observer) this.observer.disconnect();
  }

 private normalize(p: Product): Product {
  const resolved = this.productSvc.resolveImageUrl(
    p.coverImage || p.images?.[0]?.url || ''
  );
  return {
    ...p,
    id:         p.id || p._id || '',
    image:      resolved,
    coverImage: resolved,   // ← also resolve coverImage so getCoverImage fallback works
  };
}

// ── Helpers ────────────────────────────────────────────────────────────────
  getCategoryName(p: Product): string {
    if (!p.category) return '';
    return typeof p.category === 'object' ? p.category.name : p.category;
  }
 getCoverImage(p: Product): string {
  // image and coverImage are already resolved by normalize
  return p.image || p.coverImage || '';
}
  

  // ── Actions ────────────────────────────────────────────────────────────────
  setFilter(key: Filter): void {
    this.activeFilter.set(key);
    setTimeout(() => this.observeReveal(), 50);
  }

  onQuickView(product: Product): void {
    this.quickViewProduct = product;
    this.quickViewOpen    = true;
    document.body.style.overflow = 'hidden';
  }

  closeQuickView(): void {
    this.quickViewOpen = false;
    document.body.style.overflow = '';
  }

  retry(): void { this.ngOnInit(); }

  trackById(_: number, p: Product): string { return p.id; }

  // ── Reveal observer ────────────────────────────────────────────────────────
  private observeReveal(): void {
    if (this.observer) this.observer.disconnect();
    this.observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          this.observer.unobserve(e.target);
        }
      }),
      { threshold: 0.08 }
    );
    this.el.nativeElement
      .querySelectorAll('.reveal')
      .forEach((el: Element) => this.observer.observe(el));
  }
}