import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EscalaService, EscalaDTO } from '../../core/services/escala.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-clube-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clube-panel.component.html'
})
export class ClubePanelComponent implements OnInit {
  authService = inject(AuthService);
  escalaService = inject(EscalaService);

  // Form Signals
  novaData = signal('');
  novoInicio = signal('08:00');
  novoTermino = signal('18:00');
  novoTipo = signal('AVULSO');
  isLoading = signal(false);
  successMessage = signal<string | null>(null);

  ngOnInit() {
    this.escalaService.carregarMinhasEscalas().subscribe();
  }

  solicitar() {
    if (!this.novaData()) return;

    this.isLoading.set(true);
    this.successMessage.set(null);

    const dto: EscalaDTO = {
      data: this.novaData(),
      horarioInicio: this.novoInicio(),
      horarioTermino: this.novoTermino(),
      tipo: this.novoTipo()
    };

    this.escalaService.solicitarEscala(dto).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.successMessage.set('Escala solicitada com sucesso! A vaga foi enviada ao Comando e está aguardando alocação.');
        this.novaData.set('');
        
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  getStatusClass(status?: string) {
    switch (status) {
      case 'BUSCANDO_POOL': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'ESCALADO': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  }
}
