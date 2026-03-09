import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-features-strip',
  standalone: true,

  imports: [],

  template: `<section class="features-strip section">
  <div class="features-inner">
    <div class="feature-item reveal">
      <i class="ri-truck-line feature-icon"></i>
      <div class="feature-title">Livraison Offerte</div>
      <div class="feature-desc">Dès 150DT d'achat · Expédition sous 24h  </div>
    </div>
    <div class="feature-item reveal reveal-delay-1">
      <i class="ri-refund-2-line feature-icon"></i>
      <div class="feature-title">Retours Gratuits</div>
      <div class="feature-desc">30 jours pour changer d'avis · Remboursement intégral garanti</div>
    </div>
    <div class="feature-item reveal reveal-delay-2">
      <i class="ri-shield-check-line feature-icon"></i>
      <div class="feature-title">Authenticité Garantie</div>
      <div class="feature-desc">Matières sélectionnées · Fabrication française certifiée</div>
    </div>
  </div>
</section>`,
  styleUrl: './featuresStrip.css',
})
export class FeaturesStrip implements AfterViewInit, OnDestroy {
  private observer!: IntersectionObserver;
  constructor(private el: ElementRef) { }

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
