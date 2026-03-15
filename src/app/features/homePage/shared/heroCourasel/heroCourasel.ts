import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef,
  Component, computed, ElementRef, inject, OnDestroy, OnInit,
  signal, ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

interface HeroSlide {
  label:    string;
  title:    string;
  subtitle: string;
  ctas:     { text: string; type: 'primary' | 'ghost'; href: string }[];
  bgClass:  string;
  modifier: string;
  bgImage:  string;
}
@Component({
  selector: 'app-hero-carousel',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './heroCourasel.html',  // ← match the actual filename on disk
  styleUrl: './heroCourasel.css',      // ← same here
  changeDetection: ChangeDetectionStrategy.OnPush,
})
 
export class HeroCarousel implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('slidesTrack') slidesTrack!: ElementRef<HTMLDivElement>;

  private sanitizer = inject(DomSanitizer);
  private cdr       = inject(ChangeDetectorRef);
 readonly slides: HeroSlide[] = [
  {
    label:    'Nouvelle Collection',
    title:    "OFFRE <br><em> ABAYA  </em>RAMADHAN 2026<br>",
    subtitle: 'Découvrez notre sélection de tenues pour célébrer l’Aïd 2026',
    bgClass:  'slide-1-bg',
    modifier: 'slide-1',
    bgImage:  'assets/img/10.png', // abaya
    ctas: [
      { text: 'Commander', type: 'primary', href: '/boutique' },

      { text: 'Voir plus', type: 'ghost',   href: '#' },
    ],
  },
  {
    label:    'Édition Aid',
    title:    'Pièces<br><em>Traditionnelles</em>',
    subtitle: 'Jebba  pour l’Aïd — Quantités limitées',
    bgClass:  'slide-2-bg',
    modifier: 'slide-2',
    bgImage:  'assets/img/11.png', // produit général
    ctas: [
      { text: 'Commander', type: 'primary', href: '/boutique' },

      { text: 'Voir plus', type: 'ghost',   href: '#' },
    ],
  },
  {
    label:    'Offre Aid',
    title:    "Jebba<br><em>Spéciale</em><br>Disponible maintenant",
    subtitle: 'Produits  pour célébrer l’Aïd',
    bgClass:  'slide-3-bg',
    modifier: 'slide-3',
    bgImage:  'assets/img/12.png', // jebba
    ctas: [
  { text: 'Commander', type: 'primary', href: '/boutique' },

      { text: 'Voir plus', type: 'ghost',   href: '#' },
    ],
  },
];

  readonly marqueeItems = [
    'Livraison Premium', 'création Tunisienne', 'Matières Nobles',
    'Couture Artisanale', 'Service Personnalisé', 'Retours Gratuits',
    'Livraison Premium', 'Création Tunisienne', 'Matières Nobles',
    'Couture Artisanale', 'Service Personnalisé', 'Retours Gratuits',
  ];

  readonly activeIndex = signal(0);
  readonly activeSlide = computed(() => this.slides[this.activeIndex()]);

  private autoplayTimer: ReturnType<typeof setInterval> | null = null;
  private readonly AUTOPLAY_DELAY = 5000;

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.applyTransform();
    this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  goToSlide(index: number): void {
    if (index === this.activeIndex()) return;
    this.activeIndex.set(index);
    this.applyTransform();
    this.resetAutoplay();
    this.cdr.markForCheck();
  }

  changeSlide(direction: number): void {
    const next = (this.activeIndex() + direction + this.slides.length) % this.slides.length;
    this.goToSlide(next);
  }

  isActive(index: number): boolean {
    return this.activeIndex() === index;
  }

  trackByIndex(index: number): number {
    return index;
  }

  safeTitle(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private applyTransform(): void {
    if (this.slidesTrack?.nativeElement) {
      this.slidesTrack.nativeElement.style.transform =
        `translateX(-${this.activeIndex() * 100}%)`;
    }
  }

  private startAutoplay(): void {
    this.autoplayTimer = setInterval(() => this.changeSlide(+1), this.AUTOPLAY_DELAY);
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  private resetAutoplay(): void {
    this.stopAutoplay();
    this.startAutoplay();
  }
}