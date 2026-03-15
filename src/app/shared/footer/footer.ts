import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CollectionService, Collection } from '../../core/services/collection.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
<footer>
  <div class="footer-inner">
    <div class="footer-top">

      <!-- Brand -->
      <div>
        <span class="footer-brand-name">
          <img width="220" src="assets/img/whitelog.png" alt="Almalika Logo" />
        </span>
        <p class="footer-desc">Maison de mode fondée sur l'élégance intemporelle. Chaque pièce est conçue avec soin pour la femme moderne qui choisit la qualité plutôt que la quantité.</p>
        <a href="tel:+21693770653" class="footer-contact-item">
          <i class="ri-phone-line"></i> +216 93 770 653
        </a>
        <a href="mailto:almalikastore6@gmail.com" class="footer-contact-item">
          <i class="ri-mail-line"></i> almalikastore6@gmail.com
        </a>
        <span class="footer-contact-item">
          <i class="ri-map-pin-line"></i> 12 Lac 2, Les Berges du Lac, Tunis, Tunisie
        </span>
      </div>

      <!-- Collections (dynamic) -->
      <div>
        <h4 class="footer-col-title">Collections</h4>
        <ul class="footer-links">
          @if (collections().length === 0) {
            <li><a routerLink="/boutique">Voir tout</a></li>
          }
          @for (col of collections(); track col.id) {
            <li>
              <a [routerLink]="['/boutiqueuid', col.id]">{{ col.name }}</a>
            </li>
          }
        </ul>
      </div>

      <!-- Information -->
      <div>
        <h4 class="footer-col-title">Information</h4>
        <ul class="footer-links">
          <li><a routerLink="/aboutus">À Propos</a></li>
          <li><a routerLink="/contact">Contact</a></li>
          <li><a routerLink="/boutique">Boutique</a></li>
          <li><a href="#">Guide des Tailles</a></li>
          <li><a href="#">Blog Mode</a></li>
        </ul>
      </div>

      <!-- Service Client -->
      <div>
        <h4 class="footer-col-title">Service Client</h4>
        <ul class="footer-links">
          <li><a href="#">Livraison & Retours</a></li>
          <li><a href="#">Politique de Confidentialité</a></li>
          <li><a href="#">Conditions Générales</a></li>
          <li><a href="#">FAQ</a></li>
          <li><a routerLink="/commander">Suivi de Commande</a></li>
        </ul>
      </div>

    </div>

    <div class="footer-bottom">
      <div class="footer-copy">© 2025 ALMALIKA — Tous droits réservés · Maison de Mode Tunisien</div>
      <div class="footer-socials">
        <a href="https://www.instagram.com/almalikastoreq/" target="_blank" rel="noopener noreferrer" class="social-link"><i class="ri-instagram-line"></i></a>
        <a href="https://www.facebook.com/profile.php?id=61588506595981" target="_blank" rel="noopener noreferrer" class="social-link"><i class="ri-facebook-line"></i></a>
      </div>
      <div class="footer-payment">
        <i class="ri-visa-line"></i>
        <i class="ri-mastercard-fill"></i>
        <i class="ri-paypal-fill"></i>
        <i class="ri-apple-fill"></i>
      </div>
    </div>
  </div>
</footer>`,
  styleUrl: './footer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer implements OnInit {

  collections = signal<Collection[]>([]);

  constructor(private collectionSvc: CollectionService) {}

  ngOnInit(): void {
    this.collectionSvc.getAll().subscribe({
      next:  cols => this.collections.set(cols),
      error: ()   => this.collections.set([]),
    });
  }
}