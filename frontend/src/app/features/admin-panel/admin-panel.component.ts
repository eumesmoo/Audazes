import { Component, OnInit, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService, AdminDashboardResponse } from '../../core/services/admin-api.service';
import { MateriaisApiService, MaterialDidatico } from '../../core/services/materiais-api.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-panel.component.html'
})
export class AdminPanelComponent implements OnInit {
  private adminApi = inject(AdminApiService);
  private materiaisApi = inject(MateriaisApiService);
  private destroyRef = inject(DestroyRef);
  private fb = inject(FormBuilder);

  metrics = signal<AdminDashboardResponse['metrics'] | null>(null);
  escalas = signal<AdminDashboardResponse['ultimasEscalas']>([]);
  pendentes = signal<any[]>([]);
  isProcessing = signal(false);
  successMessage = signal<string | null>(null);

  // Controle de Abas
  abaAtiva = signal<'OPERACIONAL' | 'FINANCEIRO' | 'CONTEUDO'>('OPERACIONAL');
  
  // Financeiro
  faturamentoData = signal<any>(null);

  // Conteúdo (Materiais)
  materiais = signal<MaterialDidatico[]>([]);
  isSubmittingMaterial = signal(false);
  
  materialForm: FormGroup = this.fb.group({
    titulo: ['', Validators.required],
    descricao: ['', Validators.required],
    tipo: ['PDF', Validators.required],
    url: ['', [Validators.required, Validators.pattern('https?://.+')]]
  });

  ngOnInit() {
    this.carregarDados();
    this.carregarPendentes();
    this.carregarFaturamento();
    this.carregarMateriais();
  }

  setAba(aba: 'OPERACIONAL' | 'FINANCEIRO' | 'CONTEUDO') {
    this.abaAtiva.set(aba);
    if (aba === 'FINANCEIRO') this.carregarFaturamento();
    if (aba === 'CONTEUDO') this.carregarMateriais();
  }

  carregarFaturamento() {
    this.adminApi.getFaturamento()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.faturamentoData.set(data),
        error: (err) => console.error('Erro ao buscar faturamento', err)
      });
  }

  carregarMateriais() {
    this.materiaisApi.getMateriais()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.materiais.set(data),
        error: (err) => console.error('Erro ao buscar materiais', err)
      });
  }

  criarMaterial() {
    if (this.materialForm.invalid) return;
    this.isSubmittingMaterial.set(true);

    this.materiaisApi.criarMaterial(this.materialForm.value).subscribe({
      next: () => {
        this.isSubmittingMaterial.set(false);
        this.materialForm.reset({ tipo: 'PDF' });
        this.successMessage.set('Material publicado com sucesso!');
        this.carregarMateriais();
        setTimeout(() => this.successMessage.set(null), 4000);
      },
      error: (err) => {
        this.isSubmittingMaterial.set(false);
        console.error('Erro ao publicar', err);
      }
    });
  }

  carregarDados() {
    this.adminApi.getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.metrics.set(res.metrics);
          this.escalas.set(res.ultimasEscalas);
        },
        error: (err) => console.error('Erro ao buscar dashboard:', err)
      });
  }

  carregarPendentes() {
    this.adminApi.getPendentes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => this.pendentes.set(res),
        error: (err) => console.error('Erro ao buscar pendentes:', err)
      });
  }

  aprovarUsuario(id: string) {
    this.adminApi.aprovarUsuario(id).subscribe({
      next: () => {
        this.successMessage.set('Usuário aprovado com sucesso!');
        this.carregarPendentes();
        setTimeout(() => this.successMessage.set(null), 4000);
      },
      error: (err) => console.error('Erro ao aprovar', err)
    });
  }

  rodarSorteio() {
    this.isProcessing.set(true);
    this.successMessage.set(null);

    this.adminApi.rodarSorteio().subscribe({
      next: (res) => {
        this.isProcessing.set(false);
        this.successMessage.set(`Sorteio finalizado! ${res.totalAlocado} vagas foram preenchidas automaticamente.`);
        this.carregarDados();
        setTimeout(() => this.successMessage.set(null), 8000);
      },
      error: (err) => {
        console.error('Erro ao rodar sorteio', err);
        this.isProcessing.set(false);
      }
    });
  }

  exportarCSV(tipo: 'CLUBES' | 'GUARDA_VIDAS') {
    const data = this.faturamentoData();
    if (!data) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (tipo === 'CLUBES') {
      csvContent += "Clube,Horas Prestadas,Valor Devido (R$)\n";
      data.recebiveis.forEach((row: any) => {
        csvContent += `${row.nome},${row.horas},${row.valorDevido}\n`;
      });
    } else {
      csvContent += "Profissional,Horas Trabalhadas,A Receber (R$)\n";
      data.repasses.forEach((row: any) => {
        csvContent += `${row.nome},${row.horas},${row.valorReceber}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `faturamento_${tipo.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
