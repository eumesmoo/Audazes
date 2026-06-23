import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  email = signal('');
  senha = signal('');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit() {
    if (!this.email() || !this.senha()) {
      this.errorMessage.set('Preencha e-mail e senha.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.email(), this.senha()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        // Redirecionamento baseado na role
        if (res.user.role === 'ADMIN' || res.user.role === 'CLUBE') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/guardavidas']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.message);
      }
    });
  }
}
