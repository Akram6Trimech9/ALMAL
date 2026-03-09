import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  stats = signal<any>(null);
  loading = signal(true);

  cards = [
    { key: 'products',    label: 'Produits',     icon: 'ri-shirt-line',        color: 'gold',  link: '/admin/products' },
    { key: 'collections', label: 'Collections',  icon: 'ri-layout-grid-line',  color: 'blue',  link: '/admin/collections' },
    { key: 'orders',      label: 'Commandes',    icon: 'ri-shopping-bag-line', color: 'green', link: '/admin/orders' },
    { key: 'revenue',     label: 'Revenus',      icon: 'ri-money-euro-circle-line', color: 'rose', link: '/admin/orders' },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any>('/api/collections/stats').subscribe({
      next: (res) => {
        this.stats.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}