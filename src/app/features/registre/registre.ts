import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
 
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './registre.html',
  styleUrl: './registre.css',
})
export class RegisterPage {
  form = {
    name:            '',
    email:           '',
    password:        '',
    confirmPassword: '',
    role:            'admin',
  };

  loading  = false;
  error    = '';
  showPass = false;
  success  = false;

  constructor(private auth: AuthService, private router: Router) {}

  get passwordMismatch(): boolean {
    return !!this.form.confirmPassword && this.form.password !== this.form.confirmPassword;
  }

  get passwordStrength(): 'weak' | 'medium' | 'strong' {
    const p = this.form.password;
    if (p.length < 6) return 'weak';
    if (p.length >= 10 && /[A-Z]/.test(p) && /[0-9]/.test(p)) return 'strong';
    return 'medium';
  }

  onSubmit(): void {
    this.error = '';

    if (!this.form.name || !this.form.email || !this.form.password) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    if (this.passwordMismatch) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;
    const { confirmPassword, ...payload } = this.form;

    this.auth.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => this.router.navigate(['/admin/malikastore/login']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Erreur lors de la création du compte.';
      },
    });
  }
}