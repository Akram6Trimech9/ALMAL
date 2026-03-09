import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef } from '@angular/core';

@Component({
  selector: 'app-aboutus',
    standalone: true,

  imports: [CommonModule],
  template: ` 
<section class="about-hero">
  <div class="about-hero-bg"></div>
  <div class="about-hero-overlay"></div>
  <div class="about-hero-content">
    <div class="about-eyebrow">Notre Histoire</div>
    <h1 class="about-title">L'Art de la<br><em>Mode Tunisienne</em></h1>
    <p class="about-hero-sub">
      Depuis 2010, ALMALIKA incarne l'élégance à la tunisienne —<br>
      une fusion entre héritage artisanal et modernité raffinée.
    </p>
  </div>
  <div class="about-hero-scroll">
    <span>Défiler</span>
    <div class="scroll-line"></div>
  </div>
</section>

<!-- ── INTRO ── -->
<section class="about-intro section">
  <div class="about-intro-inner">
     <div class="about-intro-img reveal">
  <div class="about-img-frame">
    <img src="assets/img/20.png" alt="Boutique Almalika" class="about-img" />
  </div>
  <div class="about-img-tag">Boutique Tunis · 2010</div>
</div>
    <div class="about-intro-text reveal reveal-delay-1">
      <div class="section-eyebrow">Qui Sommes-Nous</div>
      <h2 class="section-title">Une maison de<br><em>couture engagée</em></h2>
      <p class="about-p">
        ALMALIKA est née d'un rêve simple : offrir aux femmes tunisiennes et du monde entier
        une mode qui honore à la fois l'élégance contemporaine et les valeurs de modestie.
      </p>
      <p class="about-p">
        Fondée par la styliste <strong>Hana bel lahmer </strong>, notre maison s'est construite
        sur un savoir-faire artisanal transmis de génération en génération, sublimé par une
        vision résolument moderne.
      </p>
      <div class="about-stats">
        <div class="about-stat">
          <span class="stat-number">14</span>
          <span class="stat-label">Années d'excellence</span>
        </div>
        <div class="about-stat">
          <span class="stat-number">+3K</span>
          <span class="stat-label">Clientes fidèles</span>
        </div>
        <div class="about-stat">
          <span class="stat-number">3</span>
          <span class="stat-label">Collections</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ── VALUES ── -->
<section class="about-values section">
  <div class="about-values-inner">
    <div class="section-header reveal">
      <div class="section-eyebrow">Nos Piliers</div>
      <h2 class="section-title">Ce qui nous<br><em>définit</em></h2>
    </div>
    <div class="values-grid">
      @for (v of values; track v.title) {
        <div class="value-card reveal">
          <i [class]="v.icon + ' value-icon'"></i>
          <h3 class="value-title">{{ v.title }}</h3>
          <p class="value-desc">{{ v.desc }}</p>
        </div>
      }
    </div>
  </div>
</section>

<!-- ── TIMELINE ── -->
<section class="about-timeline section">
  <div class="about-timeline-inner">
    <div class="section-header reveal">
      <div class="section-eyebrow">Notre Parcours</div>
      <h2 class="section-title">Les étapes<br><em>clés</em></h2>
    </div>
    <div class="timeline">
      @for (m of milestones; track m.year) {
        <div class="timeline-item reveal">
          <div class="timeline-year">{{ m.year }}</div>
          <div class="timeline-dot"></div>
          <div class="timeline-content">
            <div class="timeline-label">{{ m.label }}</div>
            <p class="timeline-desc">{{ m.desc }}</p>
          </div>
        </div>
      }
    </div>
  </div>
</section>

<!-- ── CTA ── -->
<section class="about-cta">
  <div class="about-cta-inner reveal">
    <div class="about-eyebrow">Rejoignez-Nous</div>
    <h2 class="about-cta-title">Découvrez nos<br><em>Collections</em></h2>
    <a href="/boutique" class="btn-cta-gold">
      Voir la Boutique <i class="ri-arrow-right-line"></i>
    </a>
  </div>
</section>`,
  styleUrl: './aboutus.css',
 })
export class Aboutus {
   private observer!: IntersectionObserver;
  constructor(private el: ElementRef) {}

  readonly values = [
    { icon: 'ri-scissors-line',    title: 'Savoir-Faire',    desc: 'Chaque pièce est conçue avec une attention méticuleuse aux détails, reflétant des décennies d\'expertise en couture tunisienne.' },
    { icon: 'ri-leaf-line',        title: 'Matières Nobles',  desc: 'Nous sélectionnons uniquement les tissus les plus fins — soie, crêpe, cachemire — pour un confort et une élégance incomparables.' },
    { icon: 'ri-heart-line',       title: 'Modestie & Style', desc: 'Nous croyons que la modestie et l\'élégance vont de pair. Chaque collection célèbre la femme dans toute sa grâce.' },
    { icon: 'ri-star-line',        title: 'Exclusivité',      desc: 'Des éditions limitées et des créations uniques pour que chaque cliente se sente véritablement privilégiée.' },
  ];

  readonly milestones = [
    { year: '2010', label: 'Fondation', desc: 'Création d\'ALMALIKA à Tunis par la styliste  Hana bel lahmer' },
    { year: '2014', label: 'Expansion', desc: 'Ouverture de la première boutique physique en centre-ville.' },
    { year: '2018', label: 'Collection Mouhajaba', desc: 'Lancement de la ligne dédiée à la mode pudique haut de gamme.' },
    { year: '2021', label: 'Mini Mode', desc: 'Naissance de la collection Enfant, pour les petites princesses.' },
    { year: '2024', label: 'Digital', desc: 'Lancement de la boutique en ligne pour servir la clientèle mondiale.' },
  ];

  ngAfterViewInit(): void {
    setTimeout(() => {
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
    }, 50);
  }

  ngOnDestroy(): void { if (this.observer) this.observer.disconnect(); }

 }
