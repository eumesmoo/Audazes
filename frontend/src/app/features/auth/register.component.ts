import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  roleSelecionada = signal<'GUARDA_VIDAS' | 'CLUBE'>('GUARDA_VIDAS');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  registerForm = this.fb.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
    telefone: ['', Validators.required],
    documento: ['', Validators.required], // Pode ser CNPJ ou Certificado
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role'] === 'CLUBE') {
        this.roleSelecionada.set('CLUBE');
      } else {
        this.roleSelecionada.set('GUARDA_VIDAS');
      }
    });
  }

  setRole(role: 'GUARDA_VIDAS' | 'CLUBE') {
    this.roleSelecionada.set(role);
    this.registerForm.reset();
  }

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const payload = {
      ...this.registerForm.value,
      role: this.roleSelecionada()
    };

    this.http.post(`${environment.apiUrl}/auth/register`, payload).subscribe({
      next: (res: any) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message || 'Cadastro realizado! Aguardando aprovação do Comando.');
        setTimeout(() => this.router.navigate(['/auth/login']), 4000);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Erro ao realizar o cadastro. Tente novamente.');
      }
    });
  }
}
