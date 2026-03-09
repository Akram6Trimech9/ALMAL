import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { CollectionService, Collection } from '../../core/services/collection.service';
import { ProductService,  } from '../../core/services/product.service';
import { Product } from '../../core/interfaces/Product';

@Component({
  selector: 'app-boutique',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './boutiqueById.html',
  styleUrl: './boutiqueById.css',
})
export class BoutiqueComponent implements OnInit {

  collection  = signal<Collection | null>(null);
  products    = signal<Product[]>([]);
  loading     = signal(true);
  activeColor = signal<string | null>(null);

  readonly apiUrl = 'http://localhost:3000';

  constructor(
    private route: ActivatedRoute,
    public  collectionSvc: CollectionService,
    private productService: ProductService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;

    this.collectionSvc.getById(id).subscribe({
      next: col => this.collection.set(col),
    });

    this.productService.getByCollection(id).subscribe({
      next: data => { this.products.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false),
    });
  }

  get filtered(): Product[] {
    const color = this.activeColor();
    if (!color) return this.products();
    return this.products().filter(p => p.colors?.includes(color));
  }

  get allColors(): string[] {
    const set = new Set<string>();
    this.products().forEach(p => p.colors?.forEach(c => set.add(c)));
    return Array.from(set);
  }

  imageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${this.apiUrl}${path}`;
  }

  colorStyle(c: string): string {
    const map: Record<string, string> = {
      black: '#111', white: '#f8f6f2', ivory: '#f5f0e8',
      taupe: '#b5a99a', beige: '#d4c5b0', navy: '#1a2744',
    };
    return map[c] ?? c;
  }

  setColor(c: string | null): void {
    this.activeColor.set(this.activeColor() === c ? null : c);
  }
}