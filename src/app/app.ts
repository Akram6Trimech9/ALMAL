import { Component, signal, AfterViewInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
 
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class App implements AfterViewInit, OnDestroy {
  protected readonly title = signal('almalikaStoreFrontend');

  menuOpen      = false;
  searchOpen    = false;
  cartOpen      = false;
  quickViewOpen = false;
  navScrolled   = false;

  private revealObserver!: IntersectionObserver;

  ngAfterViewInit(): void { this.initRevealObserver(); }
  ngOnDestroy():     void { if (this.revealObserver) this.revealObserver.disconnect(); }

  @HostListener('window:scroll')
  onScroll(): void { this.navScrolled = window.scrollY > 60; }

  private initRevealObserver(): void {
    this.revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          this.revealObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => this.revealObserver.observe(el));
  }

  toggleMenu():  void { this.menuOpen = !this.menuOpen; document.body.style.overflow = this.menuOpen ? 'hidden' : ''; }
  closeMenu():   void { this.menuOpen = false;   document.body.style.overflow = ''; }
  openSearch():  void { this.searchOpen = true;  document.body.style.overflow = 'hidden'; }
  closeSearch(): void { this.searchOpen = false; document.body.style.overflow = ''; }
  openCart():    void { this.cartOpen = true;    document.body.style.overflow = 'hidden'; }
  closeCart():   void { this.cartOpen = false;   document.body.style.overflow = ''; }

  closeQuickView(): void { this.quickViewOpen = false; document.body.style.overflow = ''; }
}