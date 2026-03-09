import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Footer } from '../../../shared/footer/footer';
import { Navbar } from '../../../shared/navbar/navbar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-client',
  imports: [Footer,Navbar,RouterOutlet],
  standalone: true,
  template: `
  <div class="topbar">
  ✦ Livraison offerte dès 150DT d'achat &nbsp;·&nbsp; Retours gratuits sous 30 jours &nbsp;·&nbsp; Service client disponible 7j/7
</div>
  <app-navbar></app-navbar>

<main class="main-content">
  <router-outlet></router-outlet>
</main>

<app-footer></app-footer>`,
  styleUrl: './client.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Client { }
