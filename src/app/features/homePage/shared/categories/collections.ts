import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Collection, CollectionService } from '../../../../core/services/collection.service';

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './collections.html',
  styleUrl: './collections.css',
})
export class Collections implements OnChanges {

  @Input() collections: Collection[] = [];

  constructor(public collectionSvc: CollectionService) {}

  ngOnChanges(): void {}   // triggers change detection when input arrives

  trackById(_: number, col: Collection): string {
    return col.id;
  }
}