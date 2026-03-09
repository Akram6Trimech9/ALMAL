import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Order, OrderService } from '../../../core/services/order.service';
 
@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commandes.html',
  styleUrl: './commandes.css',
})
export class AdminOrders implements OnInit {

  searchQuery    = signal('');
  activeStatus   = signal('all');
  selectedOrder  = signal<Order | null>(null);
  deleteTarget   = signal<Order | null>(null);
  deleting       = signal(false);
  statusUpdating = signal<string | null>(null);
  successMsg     = signal('');
  currentPage    = signal(1);

  searchTimeout: any;
  protected Math = Math;

  readonly statusOptions = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  readonly statCards = computed(() => {
    const s = this.orderSvc.stats();
    const byStatus = (key: string) =>
      s?.byStatus.find(x => x.status === key)?.count ?? 0;
    return [
      { label: 'Total',      value: this.orderSvc.meta().total,        color: 'gold',  icon: 'ri-shopping-bag-line' },
      { label: 'En attente', value: byStatus('pending'),               color: 'amber', icon: 'ri-time-line' },
      { label: 'Expédiées',  value: byStatus('shipped'),               color: 'blue',  icon: 'ri-truck-line' },
      { label: 'Livrées',    value: byStatus('delivered'),             color: 'green', icon: 'ri-check-double-line' },
      { label: 'Revenus',    value: (s?.totalRevenue ?? 0) + ' TND',   color: 'rose',  icon: 'ri-money-euro-circle-line' },
    ];
  });

  constructor(public orderSvc: OrderService) {}

  ngOnInit(): void {
    this.load();
    this.orderSvc.fetchStats();
  }

  load(): void {
    this.orderSvc.fetchOrders({
      status: this.activeStatus(),
      search: this.searchQuery(),
      page:   this.currentPage(),
    });
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.load(), 350);
  }

  setStatus(s: string): void {
    this.activeStatus.set(s);
    this.currentPage.set(1);
    this.load();
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.orderSvc.meta().pages) return;
    this.currentPage.set(p);
    this.load();
  }

  get pages(): number[] {
    return Array.from({ length: this.orderSvc.meta().pages }, (_, i) => i + 1);
  }

  onStatusChange(order: Order, status: string): void {
    this.statusUpdating.set(order.id);
    this.orderSvc.updateStatus(order.id, status).subscribe({
      next: () => {
        this.statusUpdating.set(null);
        this.flash('Statut mis à jour.');
        this.orderSvc.fetchStats();
      },
      error: (err) => {
        this.statusUpdating.set(null);
        this.orderSvc.error.set(err.error?.message || 'Erreur.');
      },
    });
  }

  confirmDelete(o: Order): void {
    this.deleteTarget.set(o);
    this.selectedOrder.set(null);
  }

  doDelete(): void {
    const o = this.deleteTarget();
    if (!o) return;
    this.deleting.set(true);
    this.orderSvc.deleteOrder(o.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.flash('Commande supprimée.');
        this.orderSvc.fetchStats();
      },
      error: (err) => {
        this.deleting.set(false);
        this.orderSvc.error.set(err.error?.message || 'Erreur.');
      },
    });
  }

  openDetail(o: Order): void { this.selectedOrder.set(o); }
  closeDetail(): void        { this.selectedOrder.set(null); }

  flash(msg: string): void {
    this.successMsg.set(msg);
    setTimeout(() => this.successMsg.set(''), 3000);
  }

  label(s: string): string { return this.orderSvc.statusLabel(s); }
}