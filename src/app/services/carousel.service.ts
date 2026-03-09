// carousel.service.ts
import { Injectable } from '@angular/core';

declare var $: any;

@Injectable({ providedIn: 'root' })
export class CarouselService {

  initializeCarousel(): void {
    // Original carousel
    $('.owl-carousel').owlCarousel({
      loop: true,
      margin: 0,
      nav: false,
      dots: true,
      items: 1,
      autoplay: true,
      autoplayTimeout: 4000,
      animateOut: 'fadeOut',
      onChanged: (event: any) => {
        const index = event.item.index - 1;
        this.syncInfo(index);
      }
    });

    // Hero carousel
    $('.hero-owl').owlCarousel({
      loop: true,
      items: 1,
      nav: true,
      dots: true,
      autoplay: true,
      autoplayTimeout: 5000,
      animateOut: 'fadeOut',
      navText: [
        '<i class="ri-arrow-left-s-line"></i>',
        '<i class="ri-arrow-right-s-line"></i>'
      ],
    });
  }

  private syncInfo(index: number): void {
    const infos = document.querySelectorAll('.carousel-info');
    infos.forEach(el => el.classList.remove('active'));
    const target = infos[index % infos.length];
    if (target) target.classList.add('active');
  }
}