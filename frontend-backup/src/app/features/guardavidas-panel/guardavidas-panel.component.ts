import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-guardavidas-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './guardavidas-panel.component.html'
})
export class GuardavidasPanelComponent implements OnInit {
  // -------------------------------------------------------------
  // STATE MANAGEMENT REATIVO VIA SIGNALS (Angular 17+)
  // -------------------------------------------------------------

  // Simula o dia da semana atual (1 = Segunda-feira). 
  // No mundo real, usaríamos new Date().getDay()
  currentDay = signal<number>(1); 
  
  // Computed Signal: Reage automaticamente quando currentDay muda
  isPoolOpen = computed(() => this.currentDay() === 1);

  // Pool Selection State
  selectedSabado = signal<boolean>(false);
  selectedDomingo = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  poolSubmitted = signal<boolean>(false);

  // Plantão Escala State (Pode vir de uma requisição HTTP)
  plantaoConfirmado = signal<any | null>(null);

  // Módulos estáticos de revisão exigidos pela IT-16 CBMRO
  modulosTeoricos = [
    { 
      titulo: 'Protocolo de Afogamento: Grau 1', 
      desc: 'Tosse sem espuma na boca/nariz. Fornecer repouso e aquecimento.', 
      link: '/modulos/afogamento-g1' 
    },
    { 
      titulo: 'Protocolo de Afogamento: Grau 2 a 4', 
      desc: 'Espuma na boca, alteração de pulso radial. Oxigenoterapia e hospital.', 
      link: '/modulos/afogamento-g2-g4' 
    },
    { 
      titulo: 'Protocolo de Afogamento: Grau 5 e 6', 
      desc: 'Parada respiratória ou cardiorrespiratória. Iniciar RCP imediata.', 
      link: '/modulos/afogamento-g5-g6' 
    },
    { 
      titulo: 'Suporte Básico de Vida (SBV)', 
      desc: 'Técnicas de compressões torácicas e ventilações de resgate (boca a boca / pocket mask).', 
      link: '/modulos/sbv' 
    }
  ];

  ngOnInit() {
    // Simulando o recebimento de um Plantão Confirmado vindo do Backend
    // Caso a variável seja null, o card ocultará a seção automaticamente no HTML
    this.plantaoConfirmado.set({
      clube: 'Clube Náutico Audazes',
      data: 'Sábado, 25/11/2026',
      horario: '08:00 às 18:00',
      endereco: 'Av. Litorânea, 1000 - Praia Dourada'
    });
  }

  // Submissão do Pool para o Backend via Serviço Assíncrono
  submitPool() {
    this.isSubmitting.set(true);
    
    // Simulação do Delay HTTP
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.poolSubmitted.set(true);
      // Aqui faria a injeção do PoolService (HTTP)
    }, 1200);
  }

  // Interação Nativa Dispositivo Móvel
  abrirGoogleMaps(endereco: string) {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
    window.open(url, '_blank');
  }
}
