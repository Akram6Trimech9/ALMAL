import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService, ProductForm } from '../../../core/services/product.service';
import { CollectionService, Collection } from '../../../core/services/collection.service';
import { Product, ProductImage } from '../../../core/interfaces/Product';

export const BG_CLASSES = [
  { value: 'prod-bg-1', label: 'Sombre Charbon',   preview: 'linear-gradient(135deg,#1c1c1c,#2a2520)' },
  { value: 'prod-bg-2', label: 'Crème Ivoire',     preview: 'linear-gradient(135deg,#f5f0e8,#e8e0d0)' },
  { value: 'prod-bg-3', label: 'Anthracite',       preview: 'linear-gradient(135deg,#2d2d2d,#1a1a1a)' },
  { value: 'prod-bg-4', label: 'Sable Rosé',       preview: 'linear-gradient(135deg,#f0ece4,#e0d8cc)' },
  { value: 'prod-bg-5', label: 'Nuit Profonde',    preview: 'linear-gradient(135deg,#0d0d1a,#1a1a2e)' },
  { value: 'prod-bg-6', label: 'Taupe Chaud',      preview: 'linear-gradient(135deg,#b5a99a,#8a7d6e)' },
];

export const PRESET_COLORS: { name: string; hex: string }[] = [
  { name: 'Noir',        hex: '#0a0a0a' },
  { name: 'Blanc',       hex: '#ffffff' },
  { name: 'Ivoire',      hex: '#f8f6f2' },
  { name: 'Taupe',       hex: '#b5a99a' },
  { name: 'Charbon',     hex: '#3a3530' },
  { name: 'Beige',       hex: '#d4c5a9' },
  { name: 'Marine',      hex: '#1a2744' },
  { name: 'Bourgogne',   hex: '#6b2737' },
  { name: 'Camel',       hex: '#c19a6b' },
  { name: 'Sauge',       hex: '#8a9e85' },
  { name: 'Gris Clair',  hex: '#b8b4aa' },
  { name: 'Marron',      hex: '#6b5d52' },
  { name: 'Bordeaux',    hex: '#8b3a3a' },
  { name: 'Olive',       hex: '#757d5e' },
  { name: 'Rose Poudré', hex: '#d4b5b5' },
  { name: 'Bleu Canard', hex: '#2d5f5f' },
  { name: 'Crème',       hex: '#f5f0e8' },
  { name: 'Bois',        hex: '#8b7355' },
];

export const DELAY_CLASSES = [
  { value: '',               label: 'Aucun' },
  { value: 'reveal-delay-1', label: '100ms' },
  { value: 'reveal-delay-2', label: '200ms' },
  { value: 'reveal-delay-3', label: '300ms' },
];

export const ICON_PRESETS = [
  { value: 'ri-shirt-line',   label: 'Chemise' },
  { value: 'ri-t-shirt-line', label: 'T-shirt' },
  { value: 'ri-women-line',   label: 'Robe' },
  { value: 'ri-men-line',     label: 'Homme' },
  { value: 'ri-handbag-line', label: 'Sac' },
  { value: 'ri-shoes-line',   label: 'Chaussures' },
  { value: 'ri-sun-line',     label: 'Été' },
  { value: 'ri-leaf-line',    label: 'Nature' },
];

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product.html',
  styleUrl: './products.css',
})
export class AdminProducts implements OnInit {

  products    = signal<Product[]>([]);
  collections = signal<Collection[]>([]);
  loading     = signal(true);
  saving      = signal(false);
  error       = signal('');
  success     = signal('');

  showModal    = signal(false);
  isEdit       = signal(false);
  deleteTarget = signal<Product | null>(null);

  selectedFiles:   File[]         = [];
  filePreviews:    string[]       = [];
  existingImages:  ProductImage[] = [];
  deletedImageIds: string[]       = [];
  selectedColors:  string[]       = [];
  colorImages:     Record<string, string> = {};

  // public — template needs access
  dragIndex: number | null = null;

  form: ProductForm = this.emptyForm();

  readonly bgClasses    = BG_CLASSES;
  readonly presetColors = PRESET_COLORS;
  readonly delayClasses = DELAY_CLASSES;
  readonly iconPresets  = ICON_PRESETS;

  // productSvc public — template calls productSvc.resolveImageUrl()
  constructor(
    public  productSvc:    ProductService,
    private collectionSvc: CollectionService,
  ) {}

  ngOnInit(): void {
    this.load();
    this.collectionSvc.getAll().subscribe({ next: data => this.collections.set(data) });
  }

  load(): void {
    this.loading.set(true);
    this.productSvc.getAll().subscribe({
      next:  data => { this.products.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.form            = this.emptyForm();
    this.selectedColors  = [];
    this.selectedFiles   = [];
    this.filePreviews    = [];
    this.existingImages  = [];
    this.deletedImageIds = [];
    this.colorImages     = {};
    this.isEdit.set(false);
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(p: Product): void {
    this.form = {
      id:         p.id || p._id,
      name:       p.name,
      category:   typeof p.category === 'object' ? (p.category as any)?.id ?? '' : p.category ?? '',
      price:      p.price,
      oldPrice:   p.oldPrice ?? '',
      badge:      p.badge    ?? '',
      badgeText:  p.badgeText ?? '',
      bgClass:    p.bgClass,
      icon:       p.icon,
      delayClass: p.delayClass ?? '',
    };
    this.selectedColors  = [...(p.colors ?? [])];
    this.existingImages  = (p.images ?? [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    this.deletedImageIds = [];
    this.selectedFiles   = [];
    this.filePreviews    = [];
    this.colorImages     = {};
    if (p.colorImages) {
      for (const [color, url] of Object.entries(p.colorImages)) {
        this.colorImages[color] = this.productSvc.resolveImageUrl(url);
      }
    }
    this.isEdit.set(true);
    this.error.set('');
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); this.error.set(''); }

  toggleColor(name: string): void {
    const idx = this.selectedColors.indexOf(name);
    if (idx >= 0) { this.selectedColors.splice(idx, 1); delete this.colorImages[name]; }
    else          { this.selectedColors.push(name); }
  }

  hasColor(name: string): boolean { return this.selectedColors.includes(name); }

  get allImageOptions(): { url: string; label: string }[] {
    const opts: { url: string; label: string }[] = [];
    this.existingImages.forEach((img, i) =>
      opts.push({ url: this.productSvc.resolveImageUrl(img.url), label: `Image ${i + 1}` })
    );
    this.filePreviews.forEach((url, i) =>
      opts.push({ url, label: `Nouveau ${i + 1}` })
    );
    return opts;
  }

  linkColorToImage(color: string, imageUrl: string): void {
    if (imageUrl) this.colorImages[color] = imageUrl;
    else          delete this.colorImages[color];
  }

  onFileChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    this.selectedFiles = files;
    this.filePreviews  = files.map(f => URL.createObjectURL(f));
  }

  removeNewFile(i: number): void {
    const url = this.filePreviews[i];
    for (const color of Object.keys(this.colorImages)) {
      if (this.colorImages[color] === url) delete this.colorImages[color];
    }
    this.selectedFiles.splice(i, 1);
    this.filePreviews.splice(i, 1);
  }

  deleteExistingImage(img: ProductImage): void {
    if (img._id) this.deletedImageIds.push(img._id);
    const idx = this.existingImages.indexOf(img);
    if (idx >= 0) this.existingImages.splice(idx, 1);
    const resolvedUrl = this.productSvc.resolveImageUrl(img.url);
    for (const color of Object.keys(this.colorImages)) {
      if (this.colorImages[color] === resolvedUrl) delete this.colorImages[color];
    }
  }

  onDragStart(index: number): void { this.dragIndex = index; }

  onDragOver(e: DragEvent, index: number): void {
    e.preventDefault();
    if (this.dragIndex === null || this.dragIndex === index) return;
    const imgs   = [...this.existingImages];
    const [item] = imgs.splice(this.dragIndex, 1);
    imgs.splice(index, 0, item);
    this.existingImages = imgs;
    this.dragIndex      = index;
  }

  onDragEnd(): void { this.dragIndex = null; }

  save(): void {
    if (!this.form.name || !this.form.category || !this.form.price) {
      this.error.set('Nom, collection et prix sont requis.');
      return;
    }
    if (this.selectedColors.length === 0) {
      this.error.set('Sélectionnez au moins une couleur.');
      return;
    }
    this.error.set('');
    this.saving.set(true);

    // Build colorImages payload
    const colorImagesPayload: Record<string, string> = {};
    for (const [color, url] of Object.entries(this.colorImages)) {
      const existing = this.existingImages.find(
        img => this.productSvc.resolveImageUrl(img.url) === url
      );
      if (existing) {
        colorImagesPayload[color] = existing.url;
      } else {
        const newIdx = this.filePreviews.indexOf(url);
        if (newIdx >= 0) colorImagesPayload[color] = `new:${newIdx}`;
      }
    }

    if (this.isEdit()) {
      // update() takes exactly 5 args — delete & reorder are separate calls after
      this.productSvc.update(
        this.form.id!,
        this.form,
        this.selectedColors,
        this.selectedFiles,
        colorImagesPayload,
      ).subscribe({
        next: () => {
          const id = this.form.id!;

          // Fire-and-forget: delete marked images
          this.deletedImageIds.forEach(imgId =>
            this.productSvc.deleteImage(id, imgId).subscribe()
          );

          // Reorder remaining images
          const orderedIds = this.existingImages
            .map(img => img._id)
            .filter((imgId): imgId is string => !!imgId);
          if (orderedIds.length > 0) {
            this.productSvc.reorderImages(id, orderedIds).subscribe();
          }

          this.saving.set(false);
          this.showModal.set(false);
          this.success.set('Produit mis à jour.');
          this.load();
          setTimeout(() => this.success.set(''), 3000);
        },
        error: (err: any) => {
          this.saving.set(false);
          this.error.set(err.error?.message || 'Une erreur est survenue.');
        },
      });
    } else {
      this.productSvc.create(
        this.form,
        this.selectedColors,
        this.selectedFiles,
        colorImagesPayload,
      ).subscribe({
        next: () => {
          this.saving.set(false);
          this.showModal.set(false);
          this.success.set('Produit créé.');
          this.load();
          setTimeout(() => this.success.set(''), 3000);
        },
        error: (err: any) => {
          this.saving.set(false);
          this.error.set(err.error?.message || 'Une erreur est survenue.');
        },
      });
    }
  }

  confirmDelete(p: Product): void { this.deleteTarget.set(p); }

  doDelete(): void {
    const p = this.deleteTarget();
    if (!p) return;
    this.productSvc.remove(p.id || p._id!).subscribe({
      next: () => {
        this.deleteTarget.set(null);
        this.success.set('Produit supprimé.');
        this.load();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err: any) => {
        this.deleteTarget.set(null);
        this.error.set(err.error?.message || 'Erreur lors de la suppression.');
      },
    });
  }

  getCategoryName(p: Product): string { return this.productSvc.getCategoryName(p); }
  getCoverImage(p: Product):   string { return this.productSvc.getCoverImage(p); }

  getColorHex(name: string): string {
    return this.presetColors.find(c => c.name === name)?.hex ?? name;
  }

  private emptyForm(): ProductForm {
    return { name:'', category:'', price:'', oldPrice:'', badge:'', badgeText:'', bgClass:'prod-bg-1', icon:'ri-shirt-line', delayClass:'' };
  }
}
