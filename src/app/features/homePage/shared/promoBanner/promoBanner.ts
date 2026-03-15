import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-promo-banner',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `<section class="promo-banner">
  <div class="promo-inner">
    <div class="promo-content reveal">
      <div class="promo-eyebrow">Offre Saisonnière</div>
      <div class="promo-title">
        Soldes<br>jusqu'à <span class="pct">−50%</span>
      </div>
      <div class="promo-subtitle">Plus de 200 pièces sélectionnées · Quantités limitées</div>
      <a routerLink="/boutique" class="btn-promo">
        Voir les Soldes <i class="ri-arrow-right-line"></i>
      </a>
    </div>
  </div>
</section>`,
  styleUrl: './promoBanner.css',
})
export class PromoBanner implements AfterViewInit, OnDestroy {
  private observer!: IntersectionObserver;
  constructor(private el: ElementRef) {}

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
    this.el.nativeElement.querySelectorAll('.reveal')
      .forEach((el: Element) => this.observer.observe(el));
  }

  ngOnDestroy(): void { if (this.observer) this.observer.disconnect(); }
}