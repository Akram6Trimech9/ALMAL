import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [],
  standalone: true, 
  template: `
<!-- FOOTER -->
<footer>
  <div class="footer-inner">
    <div class="footer-top">
      <div>
        <span class="footer-brand-name"> 
            <img width="220" src="assets/img/whitelog.png" alt="Almalika Logo" />
</span>
        <p class="footer-desc">Maison de mode fondée sur l'élégance intemporelle. Chaque pièce est conçue avec soin pour la femme moderne qui choisit la qualité plutôt que la quantité.</p>
        <a href="tel:+216 93770653" class="footer-contact-item">
          <i class="ri-phone-line"></i> +216 93770653
        </a>
        <a href="mailto:almalikastore6@gmail.com" class="footer-contact-item">
          <i class="ri-mail-line"></i> almaliakastore6@gmail.com
        </a>
        <span class="footer-contact-item">
          <i class="ri-map-pin-line"></i> 12 Lac 2, Les Berges du Lac, Tunis, Tunisie
        </span>
      </div>

      <div>
        <h4 class="footer-col-title">Collections</h4>
        <ul class="footer-links">
          <li><a href="#">Robes de Soirée</a></li>
          <li><a href="#">Tailleurs & Blazers</a></li>
          <li><a href="#">Manteaux</a></li>
          <li><a href="#">Prêt-à-Porter</a></li>
          <li><a href="#">Accessoires</a></li>
          <li><a href="#">Soldes</a></li>
        </ul>
      </div>

      <div>
        <h4 class="footer-col-title">Information</h4>
        <ul class="footer-links">
          <li><a href="#">À Propos</a></li>
          <li><a href="#">Carrières</a></li>
          <li><a href="#">Presse</a></li>
          <li><a href="#">Blog Mode</a></li>
          <li><a href="#">Guide des Tailles</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
      </div>

      <div>
        <h4 class="footer-col-title">Service Client</h4>
        <ul class="footer-links">
          <li><a href="#">Livraison & Retours</a></li>
          <li><a href="#">Politique de Confidentialité</a></li>
          <li><a href="#">Conditions Générales</a></li>
          <li><a href="#">FAQ</a></li>
          <li><a href="#">Suivi de Commande</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-copy">© 2025 ALMALIKA — Tous droits réservés · Maison de Mode Tunisien</div>
      <div class="footer-socials">
        <a href="#" class="social-link"><i class="ri-instagram-line"></i></a>
        <a href="#" class="social-link"><i class="ri-pinterest-line"></i></a>
        <a href="#" class="social-link"><i class="ri-facebook-line"></i></a>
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
export class Footer { }
