import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  CollectionService,
  Collection as ICollection,
  CollectionForm,
} from '../../../core/services/collection.service';

@Component({
  selector: 'app-admin-collections',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './collection.html',
  styleUrl: './collection.css',
})
export class AdminCollections implements OnInit {

  collections  = signal<ICollection[]>([]);
  loading      = signal(true);
  saving       = signal(false);
  error        = signal('');
  success      = signal('');

  showModal    = signal(false);
  deleteTarget = signal<ICollection | null>(null);

  bgImageFile: File | null = null;
  bgPreview   = '';

  form: CollectionForm = this.emptyForm();

  // ── Predefined options ─────────────────────────────────────

  tagOptions = [
    { value: 'femme',      label: 'Femme',      icon: 'ri-women-line' },
    { value: 'homme',      label: 'Homme',       icon: 'ri-men-line' },
    { value: 'enfant',     label: 'Enfant',      icon: 'ri-bear-smile-line' },
    { value: 'nouveautes', label: 'Nouveautés',  icon: 'ri-star-line' },
    { value: 'soldes',     label: 'Soldes',      icon: 'ri-price-tag-3-line' },
    { value: 'accessoires',label: 'Accessoires', icon: 'ri-handbag-line' },
  ];

  bgClassOptions = [
    { value: 'col-bg-1', label: 'Or doux',      color: 'linear-gradient(135deg,#c9a96e,#e8d5a3)' },
    { value: 'col-bg-2', label: 'Nuit bleue',   color: 'linear-gradient(135deg,#1a2a4a,#2d4a7a)' },
    { value: 'col-bg-3', label: 'Rose poudré',  color: 'linear-gradient(135deg,#c8a0a0,#e8c8c8)' },
    { value: 'col-bg-4', label: 'Vert sauge',   color: 'linear-gradient(135deg,#6a8a6a,#a0c0a0)' },
    { value: 'col-bg-5', label: 'Charbon',      color: 'linear-gradient(135deg,#2a2a2a,#444)' },
    { value: 'col-bg-6', label: 'Ivoire',       color: 'linear-gradient(135deg,#e8e0d0,#f5f0e8)' },
  ];

  delayOptions = [
    { value: 'reveal-delay-1', label: 'En premier',    sub: 'Apparaît immédiatement',  barWidth: '25%' },
    { value: 'reveal-delay-2', label: 'Deuxième',      sub: 'Légère pause (0.2s)',     barWidth: '50%' },
    { value: 'reveal-delay-3', label: 'Troisième',     sub: 'Pause moyenne (0.4s)',    barWidth: '75%' },
    { value: 'reveal-delay-4', label: 'En dernier',    sub: 'Apparaît en fin (0.6s)',  barWidth: '100%' },
  ];

  constructor(private collectionService: CollectionService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.collectionService.getAll().subscribe({
      next:  data => { this.collections.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.form        = this.emptyForm();
    this.bgImageFile = null;
    this.bgPreview   = '';
    this.error.set('');
    this.showModal.set(true);
  }

  onFileChange(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.bgImageFile = file;
    this.bgPreview   = URL.createObjectURL(file);
  }

  save(): void {
    if (!this.form.name || !this.form.tag || !this.form.bgClass || !this.form.delayClass) {
      this.error.set('Merci de remplir tous les champs obligatoires.');
      return;
    }
    this.error.set('');
    this.saving.set(true);

    this.collectionService.create(this.form, this.bgImageFile ?? undefined).subscribe({
      next: () => {
        this.saving.set(false);
        this.showModal.set(false);
        this.success.set('Collection créée avec succès !');
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: err => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Une erreur est survenue. Veuillez réessayer.');
      },
    });
  }

  confirmDelete(c: ICollection): void { this.deleteTarget.set(c); }

  doDelete(): void {
    const c = this.deleteTarget();
    if (!c) return;
    this.collectionService.remove(c.id || c._id!).subscribe({
      next: () => {
        this.deleteTarget.set(null);
        this.success.set('Collection supprimée.');
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: err => {
        this.deleteTarget.set(null);
        this.error.set(err.error?.message || 'Erreur lors de la suppression.');
      },
    });
  }

  private emptyForm(): CollectionForm {
    return { name: '', tag: '', bgClass: '', delayClass: '' };
  }
}