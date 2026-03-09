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
      this.error.set('Tous les champs sont requis.');
      return;
    }
    this.error.set('');
    this.saving.set(true);

    this.collectionService.create(this.form, this.bgImageFile ?? undefined).subscribe({
      next: () => {
        this.saving.set(false);
        this.showModal.set(false);
        this.success.set('Collection créée.');
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: err => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Une erreur est survenue.');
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