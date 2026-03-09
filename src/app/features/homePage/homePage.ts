import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { HeroCarousel }   from './shared/heroCourasel/heroCourasel';
import { LastPeaces }     from './shared/lastPeaces/lastPeaces';
import { PromoBanner }    from './shared/promoBanner/promoBanner';
import { FeaturesStrip }  from './shared/featuresStrip/featuresStrip';
import { Collections }    from './shared/categories/collections';

import { CollectionService, Collection } from '../../core/services/collection.service';
import { ProductService }       from '../../core/services/product.service';
import { Product } from '../../core/interfaces/Product';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [HeroCarousel, Collections, LastPeaces, PromoBanner, FeaturesStrip],
  templateUrl: './homePage.html',
  styleUrl: './homePage.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit {

  collections = signal<Collection[]>([]);
  products    = signal<Product[]>([]);
  loading     = signal(true);

  constructor(
    private collectionSvc: CollectionService,
    private productSvc:    ProductService,
  ) {}

  ngOnInit(): void {
    // Single parallel request — both fire at the same time
    forkJoin({
      collections: this.collectionSvc.getAll(),
      products:    this.productSvc.getAll(),
    }).subscribe({
      next: ({ collections, products }) => {
        this.collections.set(collections);
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}