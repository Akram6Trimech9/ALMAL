import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { OrderService, CreateOrderPayload } from '../../core/services/order.service';

interface CheckoutForm {
  customerName:  string;
  customerEmail: string;
  phone:         string;
  street:        string;
  city:          string;
  zip:           string;
  country:       string;
  notes:         string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {

  readonly cart    = inject(CartService);
  private orderSvc = inject(OrderService);
  private router   = inject(Router);

  submitting = signal(false);
  error      = signal('');
  success    = signal(false);

  form: CheckoutForm = {
    customerName:  '',
    customerEmail: '',
    phone:         '',
    street:        '',
    city:          '',
    zip:           '',
    country:       'Tunisie',
    notes:         '',
  };

  submit(): void {
    if (!this.form.customerName || !this.form.phone || !this.form.city) {
      this.error.set('Veuillez remplir les champs obligatoires.');
      return;
    }
    if (this.cart.items().length === 0) {
      this.error.set('Votre panier est vide.');
      return;
    }

    this.error.set('');
    this.submitting.set(true);

    // ✅ Typed as CreateOrderPayload — product is string (ObjectId)
    const payload: CreateOrderPayload = {
      customerName:  this.form.customerName,
      customerEmail: this.form.customerEmail,
      phone:         this.form.phone,
      address: {
        street:  this.form.street,
        city:    this.form.city,
        zip:     this.form.zip,
        country: this.form.country,
      },
      notes:    this.form.notes,
      items:    this.cart.items().map(i => ({
        product:  i.id,
        quantity: i.quantity,
        price:    i.price,
        name:     i.name,
      })),
      subtotal: this.cart.subtotal(),
      shipping: this.cart.shipping(),
      total:    this.cart.total(),
    };

    this.orderSvc.createOrder(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
        this.cart.clear();
      },
      error: (err: any) => {
        this.submitting.set(false);
        this.error.set(err.error?.message || 'Erreur lors de la commande.');
      },
    });
  }
}