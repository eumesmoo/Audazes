import { Component, OnInit, inject, signal, DestroyRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { MateriaisApiService, MaterialDidatico } from '../../core/services/materiais-api.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, NgClass],
  template: `
    <div class="min-h-screen bg-bg-light font-sans text-text-main selection:bg-nautical-blue selection:text-white flex flex-col">
      
      <!-- Navbar Institucional -->
      <nav class="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200 shadow-sm transition-all">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-24">
            
            <!-- Logo Audazes -->
            <div class="flex items-center gap-4 cursor-pointer" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">
              <!-- DICA: O usuário deve colocar as logos em public/logo-audazes.png -->
              <img src="logo-audazes.png" alt="Brasão Audazes" class="w-14 h-14 object-contain drop-shadow-md" onerror="this.style.display='none'">
              <div class="flex flex-col">
                <span class="font-heading font-black text-2xl tracking-tight text-nautical-blue leading-none">SISTEMA AUDAZES</span>
                <span class="font-sans font-medium text-xs tracking-widest text-text-muted uppercase mt-1">Corpo de Bombeiros Militar</span>
              </div>
            </div>

            <!-- Desktop Menu -->
            <div class="hidden md:flex items-center gap-6">
              <a href="#manuais" class="text-text-main hover:text-nautical-blue font-semibold px-2 transition-colors">Manuais Públicos</a>
              
              @if (!authService.isAuthenticated()) {
                <a routerLink="/login" class="text-text-main hover:text-nautical-blue font-bold px-2 transition-colors">Entrar no Painel</a>
                <a routerLink="/auth/register" class="bg-nautical-blue hover:bg-nautical-blue/90 text-white px-6 py-2.5 rounded-lg font-bold shadow-md transition-all hover:-translate-y-0.5 border-b-4 border-nautical-blue/80 active:border-b-0 active:translate-y-0.5">
                  Cadastre-se
                </a>
              } @else {
                @if (authService.currentUserRole() === 'ADMIN' || authService.currentUserRole() === 'CLUBE') {
                  <a routerLink="/admin" class="text-text-main hover:text-nautical-blue font-bold px-2 transition-colors">Acessar Painel</a>
                }
                @if (authService.currentUserRole() === 'GUARDA_VIDAS') {
                  <a routerLink="/guardavidas" class="text-text-main hover:text-nautical-blue font-bold px-2 transition-colors">Acessar Painel</a>
                }
                <button (click)="authService.logout()" class="text-audazes-red font-bold px-4 py-2 border border-audazes-red/20 hover:bg-audazes-red/10 rounded-lg transition-colors">Sair da Conta</button>
              }
            </div>

            <!-- Mobile Menu Toggle -->
            <div class="md:hidden flex items-center">
              <button (click)="toggleMobileMenu()" class="text-nautical-blue p-2 focus:outline-none">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  @if (!isMobileMenuOpen()) {
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                  } @else {
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                  }
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        <!-- Mobile Menu Dropdown -->
        <div class="md:hidden transition-all duration-300 ease-in-out overflow-hidden bg-white border-b border-gray-100 shadow-lg"
             [ngClass]="{'max-h-64 opacity-100 py-4': isMobileMenuOpen(), 'max-h-0 opacity-0 py-0': !isMobileMenuOpen()}">
          <div class="flex flex-col gap-4 px-6">
             <a href="#manuais" (click)="toggleMobileMenu()" class="font-semibold text-text-main">Manuais Públicos</a>
             
             @if (!authService.isAuthenticated()) {
               <a routerLink="/login" (click)="toggleMobileMenu()" class="font-bold text-nautical-blue">Entrar no Painel</a>
               <a routerLink="/auth/register" (click)="toggleMobileMenu()" class="bg-nautical-blue text-white text-center py-3 rounded-lg font-bold shadow-md">Cadastre-se</a>
             } @else {
                @if (authService.currentUserRole() === 'ADMIN' || authService.currentUserRole() === 'CLUBE') {
                  <a routerLink="/admin" (click)="toggleMobileMenu()" class="font-bold text-nautical-blue">Acessar Painel</a>
                }
                @if (authService.currentUserRole() === 'GUARDA_VIDAS') {
                  <a routerLink="/guardavidas" (click)="toggleMobileMenu()" class="font-bold text-nautical-blue">Acessar Painel</a>
                }
                <button (click)="authService.logout(); toggleMobileMenu()" class="text-audazes-red font-bold text-left py-2">Sair da Conta</button>
             }
          </div>
        </div>
      </nav>

      <!-- Primeira Dobra: Hero Section (Design Limpo e B2B) -->
      <div class="relative overflow-hidden bg-bg-light border-b border-gray-200">
        <!-- Background Decorativo Sofisticado -->
        <div class="absolute right-0 top-0 w-1/2 h-full bg-nautical-blue/5 rounded-l-[120px] transform translate-x-1/4 -skew-x-12"></div>
        
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative pt-24 pb-32 flex flex-col lg:flex-row items-center gap-12">
          
          <!-- Bloco de Texto (Esquerda) -->
          <div class="lg:w-3/5 z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-audazes-red/10 border border-audazes-red/20 text-audazes-red font-bold text-xs tracking-widest uppercase mb-8">
              <span class="w-2 h-2 rounded-full bg-audazes-red animate-pulse"></span>
              Plataforma Oficial
            </div>
            
            <h1 class="font-heading text-5xl md:text-7xl font-black text-nautical-blue leading-[1.1] mb-6">
              A evolução do <br/>
              <span class="text-nautical-blue/80">Salvamento Aquático</span>
            </h1>
            
            <p class="text-lg md:text-xl text-text-muted mb-10 max-w-2xl leading-relaxed">
              Conectamos Clubes, Balneários e Parques Aquáticos ao melhor efetivo de Guarda-Vidas Civis. Escala inteligente, segurança jurídica e excelência operacional corporativa.
            </p>
            
            <div class="flex flex-col sm:flex-row gap-5">
              <!-- Botão Principal: Destaque Amarelo -->
              <a routerLink="/auth/register" [queryParams]="{role: 'CLUBE'}" 
                 class="group relative inline-flex items-center justify-center bg-audazes-yellow text-nautical-blue px-8 py-4 rounded-xl font-black text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 overflow-hidden">
                <span class="relative z-10 flex items-center gap-2">
                  Contratar para meu Clube
                  <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </span>
                <div class="absolute inset-0 h-full w-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              </a>
              
              <!-- Botão Secundário: Sóbrio e Vazado -->
              <a routerLink="/auth/register" [queryParams]="{role: 'GUARDA_VIDAS'}" 
                 class="inline-flex items-center justify-center bg-transparent border-2 border-nautical-blue/20 text-nautical-blue px-8 py-4 rounded-xl font-bold text-lg hover:border-nautical-blue hover:bg-nautical-blue/5 transition-all gap-2">
                <!-- DICA: Imagem do Guarda-Vidas minimalista no botão -->
                <img src="logo-gv.png" alt="GV" class="w-6 h-6 object-contain" onerror="this.style.display='none'">
                Sou Guarda-Vidas
              </a>
            </div>
          </div>
          
          <!-- Elemento Visual / Logo Grande (Direita) -->
          <div class="hidden lg:flex lg:w-2/5 justify-center items-center z-10">
            <div class="relative">
              <div class="absolute inset-0 bg-audazes-yellow/20 blur-[100px] rounded-full w-96 h-96"></div>
              <img src="logo-audazes.png" alt="Brasão Audazes" class="relative z-10 w-96 drop-shadow-2xl hover:scale-105 transition-transform duration-700 ease-out" onerror="this.style.display='none'">
            </div>
          </div>
          
        </div>
      </div>

      <!-- Public Manuals Section -->
      <div id="manuais" class="py-24 bg-white flex-1">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-16">
            <h2 class="font-heading text-3xl md:text-4xl font-black text-nautical-blue">Materiais e Diretrizes Abertas</h2>
            <div class="w-24 h-1.5 bg-audazes-yellow mx-auto mt-6 mb-6 rounded-full"></div>
            <p class="text-text-muted mt-4 max-w-2xl mx-auto text-lg">Acesso corporativo aos manuais de prevenção e protocolos oficiais de salvamento.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (mat of materiais(); track mat.id) {
              <div class="bg-bg-light rounded-2xl p-8 border border-border-subtle shadow-sm hover:shadow-lg transition-all group flex flex-col h-full hover:-translate-y-1">
                <div class="w-14 h-14 bg-nautical-blue/5 text-nautical-blue rounded-xl flex items-center justify-center mb-6 group-hover:bg-nautical-blue group-hover:text-white transition-colors border border-nautical-blue/10">
                  @if (mat.tipo === 'VIDEO') {
                    <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  } @else {
                    <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  }
                </div>
                
                <h3 class="font-heading font-bold text-xl text-nautical-blue mb-3">{{ mat.titulo }}</h3>
                <p class="text-text-muted flex-1 leading-relaxed">{{ mat.descricao }}</p>
                
                <button (click)="abrirMaterial(mat.url)" class="mt-8 w-full bg-white hover:bg-nautical-blue hover:text-white text-nautical-blue font-bold py-3 rounded-xl transition-all border-2 border-nautical-blue/20 group-hover:border-transparent">
                  Acessar Documento
                </button>
              </div>
            }
            @if (materiais().length === 0) {
              <div class="col-span-full py-20 text-center bg-bg-light rounded-3xl border-2 border-border-subtle border-dashed">
                <svg class="w-16 h-16 text-text-muted/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                <h3 class="font-heading text-xl font-bold text-nautical-blue">Biblioteca em Atualização</h3>
                <p class="text-text-muted mt-2">Os manuais oficiais estão sendo formatados pelo Comando Geral.</p>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Footer B2B Sóbrio -->
      <footer class="bg-nautical-blue text-white py-12 border-t border-blue-900/50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left md:flex justify-between items-center">
          <div class="flex flex-col md:flex-row items-center gap-6">
            <img src="logo-audazes.png" alt="Audazes" class="w-12 h-12 grayscale opacity-80" onerror="this.style.display='none'">
            <div>
              <p class="font-heading font-bold text-lg">Sistema Audazes &copy; 2026</p>
              <p class="text-blue-200/60 text-sm mt-1">Corpo de Bombeiros Militar do Estado de Rondônia.</p>
            </div>
          </div>
          <div class="mt-8 md:mt-0 flex gap-6 text-sm text-blue-200/60 font-medium justify-center">
            <a href="#" class="hover:text-audazes-yellow transition-colors">Termos de Serviço</a>
            <a href="#" class="hover:text-audazes-yellow transition-colors">Privacidade e Dados</a>
            <a href="#" class="hover:text-audazes-yellow transition-colors">Contato Comando</a>
          </div>
        </div>
      </footer>

    </div>
  `
})
export class LandingPageComponent implements OnInit {
  materiaisApi = inject(MateriaisApiService);
  destroyRef = inject(DestroyRef);
  authService = inject(AuthService);
  
  // Signals de estado e dados
  materiais = signal<MaterialDidatico[]>([]);
  isMobileMenuOpen = signal<boolean>(false);

  ngOnInit() {
    this.carregarMateriais();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(v => !v);
  }

  carregarMateriais() {
    this.materiaisApi.getMateriais()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.materiais.set(data),
        error: (err) => console.error('Erro ao carregar materiais públicos:', err)
      });
  }

  abrirMaterial(url: string) {
    window.open(url, '_blank');
  }
}
