import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact-us',
  imports: [FormsModule],
  template: `<section class="contact-hero">
  <div class="contact-hero-content">
    <div class="contact-eyebrow">Contactez-Nous</div>
    <h1 class="contact-title">Nous sommes<br><em>à votre écoute</em></h1>
    <p class="contact-hero-sub">
      Une question, un conseil style ou une commande spéciale ?<br>
      Notre équipe vous répond sous 24h.
    </p>
  </div>
</section>

<!-- ── MAIN ── -->
<section class="contact-main section">
  <div class="contact-main-inner">

    <!-- INFO COLUMN -->
    <div class="contact-info-col reveal">
      <div class="section-eyebrow">Nos Coordonnées</div>
      <h2 class="contact-info-title">Venez nous<br><em>rendre visite</em></h2>

      <div class="contact-info-list">
        @for (info of infos; track info.label) {
          <div class="contact-info-item">
            <i [class]="info.icon + ' contact-info-icon'"></i>
            <div>
              <div class="contact-info-label">{{ info.label }}</div>
              <div class="contact-info-value">{{ info.value }}</div>
            </div>
          </div>
        }
      </div>

      <div class="contact-socials">
        <div class="contact-socials-label">Suivez-Nous</div>
        <div class="contact-socials-icons">
          <a href="#" class="social-btn"><i class="ri-instagram-line"></i></a>
          <a href="#" class="social-btn"><i class="ri-facebook-line"></i></a>
          <a href="#" class="social-btn"><i class="ri-tiktok-line"></i></a>
        </div>
      </div>
    </div>

    <!-- FORM COLUMN -->
    <div class="contact-form-col reveal reveal-delay-1">

      @if (!submitted) {

        <div class="form-header">
          <div class="section-eyebrow">Envoyez un Message</div>
          <h2 class="contact-form-title">Parlez-nous de<br><em>votre projet</em></h2>
        </div>

        <div class="contact-form">

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nom complet *</label>
              <input
                type="text"
                class="form-input"
                placeholder="Votre nom"
                [(ngModel)]="form.name" />
            </div>
            <div class="form-group">
              <label class="form-label">Email *</label>
              <input
                type="email"
                class="form-input"
                placeholder="votre@email.com"
                [(ngModel)]="form.email" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Sujet</label>
            <select class="form-input form-select" [(ngModel)]="form.subject">
              <option value="" disabled selected>Choisir un sujet</option>
              @for (s of subjects; track s) {
                <option [value]="s">{{ s }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Message *</label>
            <textarea
              class="form-input form-textarea"
              placeholder="Décrivez votre demande..."
              rows="6"
              [(ngModel)]="form.message">
            </textarea>
          </div>

          <button
            class="btn-send"
            [class.sending]="sending"
            (click)="onSubmit()">
            @if (sending) {
              <i class="ri-loader-4-line spin"></i> Envoi en cours...
            } @else {
              <i class="ri-send-plane-line"></i> Envoyer le Message
            }
          </button>

        </div>

      } @else {

        <!-- SUCCESS STATE -->
        <div class="form-success">
          <div class="success-icon">
            <i class="ri-check-line"></i>
          </div>
          <h3 class="success-title">Message envoyé !</h3>
          <p class="success-desc">
            Merci pour votre message. Notre équipe vous répondra dans les 24 heures.
          </p>
          <button class="btn-reset" (click)="resetForm()">
            Envoyer un autre message
          </button>
        </div>

      }

    </div>

  </div>
</section>

<!-- ── MAP PLACEHOLDER ── -->
<div class="contact-map">
  <div class="map-placeholder">
    <i class="ri-map-2-line"></i>
    <span>12 Rue de Carthage, Tunis</span>
  </div>
</div>`,
  styleUrl: './contactUs.css',
}) export class Contact implements AfterViewInit, OnDestroy {
  private observer!: IntersectionObserver;
  constructor(private el: ElementRef) {}

  form = {
    name:    '',
    email:   '',
    subject: '',
    message: '',
  };

  submitted = false;
  sending   = false;

  readonly subjects = [
    'Commande & Livraison',
    'Retour & Remboursement',
    'Conseil Style',
    'Partenariat',
    'Autre',
  ];

  readonly infos = [
    { icon: 'ri-map-pin-line',    label: 'Adresse',     value: '12 Rue de Carthage, Tunis 1000, Tunisie' },
    { icon: 'ri-phone-line',      label: 'Téléphone',   value: '+216 93770653' },
    { icon: 'ri-mail-line',       label: 'Email',       value: 'calmaliakastore6@gmail.com' },
    { icon: 'ri-time-line',       label: 'Horaires',    value: 'Lun–Sam : 9h–19h · Dim : 10h–15h' },
  ];

  onSubmit(): void {
    if (!this.form.name || !this.form.email || !this.form.message) return;
    this.sending = true;
    setTimeout(() => {
      this.sending   = false;
      this.submitted = true;
    }, 1500);
  }

  resetForm(): void {
    this.submitted = false;
    this.form = { name: '', email: '', subject: '', message: '' };
  }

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

  ngOnDestroy(): void { if (this.observer) this.observer.disconnect(); }}
