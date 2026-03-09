import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
 
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  form = { email: '', password: '' };

  loading  = false;
  error    = '';
  showPass = false;

  constructor(private auth: AuthService) {}

  onSubmit(): void {
    this.error = '';

    if (!this.form.email || !this.form.password) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    this.loading = true;

    this.auth.login(this.form.email, this.form.password).subscribe({
      next: () => {
        this.loading = false;
        // AuthService handles token storage + redirect is done in component
        window.location.href = '/admin';  // or router.navigate(['/admin'])
      },
      error: (err:any) => {
        this.loading = false;
        this.error = err.error?.message || 'Email ou mot de passe incorrect.';
      },
    });
  }
}