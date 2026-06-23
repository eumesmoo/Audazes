import { Component, signal, computed, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PoolApiService, PoolStatusResponse } from '../../core/services/pool-api.service';
import { EscalaService } from '../../core/services/escala.service';
import { MateriaisApiService, MaterialDidatico } from '../../core/services/materiais-api.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-guardavidas-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './guardavidas-panel.component.html'
})
export class GuardavidasPanelComponent implements OnInit {
  poolApi = inject(PoolApiService);
  escalaApi = inject(EscalaService);
  materiaisApi = inject(MateriaisApiService);
  auth = inject(AuthService);
  fb = inject(FormBuilder);
  destroyRef = inject(DestroyRef);

  abaAtiva = signal<'ESCALAS' | 'ACADEMIA'>('ESCALAS');

  poolSettings = signal<any>(null);
  minhasEscalas = signal<any[]>([]);
  materiais = signal<MaterialDidatico[]>([]);

  selectedSabado = signal<boolean>(false);
  selectedDomingo = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  isAcaoLoading = signal<string | null>(null);
  poolSubmitted = signal<boolean>(false);
  plantaoConfirmado = signal<PoolStatusResponse['plantaoConfirmado'] | null>(null);

  poolForm: FormGroup = this.fb.group({
    sabado: [false],
    domingo: [false]
  });

  ngOnInit() {
    this.carregarPool();
    this.carregarMinhasEscalas();
    this.carregarMateriais();
  }

  setAba(aba: 'ESCALAS' | 'ACADEMIA') {
    this.abaAtiva.set(aba);
    if (aba === 'ACADEMIA' && this.materiais().length === 0) {
      this.carregarMateriais();
    }
  }

  carregarMateriais() {
    this.materiaisApi.getMateriais()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.materiais.set(data),
        error: (err) => console.error('Erro ao buscar materiais', err)
      });
  }

  carregarPool() {
    this.poolApi.getStatus()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (status) => {
          this.poolSubmitted.set(status.poolSubmitted);
          this.plantaoConfirmado.set(status.plantaoConfirmado);
        },
        error: (err) => console.error('Erro ao buscar status do Pool:', err)
      });
  }

  carregarMinhasEscalas() {
    this.escalaApi.getMinhasEscalasGv()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (escalas) => this.minhasEscalas.set(escalas),
        error: (err) => console.error('Erro ao buscar escalas do GV', err)
      });
  }

  fazerCheckIn(escalaId: string) {
    this.isAcaoLoading.set(escalaId);
    this.escalaApi.fazerCheckIn(escalaId).subscribe({
      next: () => {
        this.isAcaoLoading.set(null);
        this.carregarMinhasEscalas();
      },
      error: (err: any) => {
        this.isAcaoLoading.set(null);
        alert('Erro ao fazer check-in.');
      }
    });
  }

  fazerCheckOut(escalaId: string) {
    this.isAcaoLoading.set(escalaId);
    this.escalaApi.fazerCheckOut(escalaId).subscribe({
      next: () => {
        this.isAcaoLoading.set(null);
        this.carregarMinhasEscalas();
      },
      error: (err: any) => {
        this.isAcaoLoading.set(null);
        alert('Erro ao fazer check-out.');
      }
    });
  }

  cancelarEscala(escalaId: string) {
    if (!confirm('Atenção: Ao devolver esta vaga, você a perderá imediatamente. Deseja prosseguir?')) return;
    
    this.isAcaoLoading.set(escalaId);
    this.escalaApi.cancelarEscala(escalaId).subscribe({
      next: () => {
        this.isAcaoLoading.set(null);
        this.carregarMinhasEscalas();
        alert('Vaga devolvida com sucesso.');
      },
      error: (err: any) => {
        this.isAcaoLoading.set(null);
        alert('Erro ao cancelar a escala.');
      }
    });
  }

  submitPool() {
    this.isSubmitting.set(true);
    
    const diasEscolhidos: string[] = [];
    if (this.selectedSabado()) diasEscolhidos.push('SABADO');
    if (this.selectedDomingo()) diasEscolhidos.push('DOMINGO');

    this.poolApi.submitPool(diasEscolhidos)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.isSubmitting.set(false);
          if (response.success) {
            this.poolSubmitted.set(true);
          }
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Falha na submissão:', err);
          alert('Houve um erro de rede ao sincronizar. Tente novamente.');
        }
      });
  }

  abrirMaterial(url: string) {
    window.open(url, '_blank');
  }

  abrirGoogleMaps(endereco: string) {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
    window.open(url, '_blank');
  }
}
