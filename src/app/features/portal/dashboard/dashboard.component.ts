import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CustomerPackagesService } from '../../../core/services/customer-packages.service';
import { CustomerPackage, PaginatedResponse } from '../../../shared/models';
import { AsociarPaqueteComponent } from '../packages/asociar-paquete/asociar-paquete.component';

type LoadingState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AsociarPaqueteComponent],
  template: `
    <div class="dashboard">
      <section class="welcome-section">
        <h1>Hola, {{ userName() }}!</h1>
        <p>Bienvenido al portal de clientes. Aqui puedes ver el estado de tus envios.</p>
      </section>

      <section class="stats-section">
        <div class="stat-card">
          <div class="stat-icon total">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ totalPackages() }}</span>
            <span class="stat-label">Total de paquetes</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon transit">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ inTransitCount() }}</span>
            <span class="stat-label">En transito</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon delivered">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ deliveredCount() }}</span>
            <span class="stat-label">Entregados</span>
          </div>
        </div>
      </section>

      <section class="asociar-section">
        <app-asociar-paquete (paqueteAsociado)="onPaqueteAsociado($event)" />
      </section>

      <section class="recent-section">
        <div class="section-header">
          <h2>Paquetes Recientes</h2>
          <a routerLink="/portal/packages" class="view-all">Ver todos</a>
        </div>

        @switch (state()) {
          @case ('loading') {
            <div class="loading-container">
              <div class="spinner"></div>
              <p>Cargando paquetes...</p>
            </div>
          }

          @case ('error') {
            <div class="error-container">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <p>{{ errorMessage() }}</p>
              <button (click)="loadPackages()">Reintentar</button>
            </div>
          }

          @case ('success') {
            @if (packages().length === 0) {
              <div class="empty-container">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                </svg>
                <h3>No tienes paquetes</h3>
                <p>Cuando tengas envios, apareceran aqui</p>
                <a routerLink="/tracking" class="track-button">Rastrear un paquete</a>
              </div>
            } @else {
              <div class="packages-list">
                @for (pkg of packages(); track pkg.id_paquete) {
                  <a [routerLink]="['/portal/packages', pkg.id_paquete]" class="package-item">
                    <div class="package-icon" [class]="getStatusClass(pkg.estado_actual)">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                      </svg>
                    </div>
                    <div class="package-info">
                      <span class="tracking-code">{{ pkg.codigo_rastreo }}</span>
                      <span class="destination">{{ pkg.punto_destino.nombre }}</span>
                    </div>
                    <div class="package-status">
                      <span class="status-badge" [class]="getStatusClass(pkg.estado_actual)">
                        {{ formatStatus(pkg.estado_actual) }}
                      </span>
                      <span class="date">{{ formatDate(pkg.creado_en) }}</span>
                    </div>
                    <svg class="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </a>
                }
              </div>
            }
          }
        }
      </section>
    </div>
  `,
  styles: [
    `
      .dashboard {
        display: flex;
        flex-direction: column;
        gap: 2rem;
      }

      .welcome-section h1 {
        margin: 0 0 0.5rem;
        font-size: 1.75rem;
        font-weight: 700;
        color: #1f2937;
      }

      .welcome-section p {
        margin: 0;
        color: #6b7280;
      }

      .stats-section {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }

      .stat-card {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .stat-icon.total {
        background: #ede9fe;
        color: #7c3aed;
      }

      .stat-icon.transit {
        background: #fef3c7;
        color: #d97706;
      }

      .stat-icon.delivered {
        background: #d1fae5;
        color: #059669;
      }

      .stat-info {
        display: flex;
        flex-direction: column;
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
      }

      .stat-label {
        font-size: 0.875rem;
        color: #6b7280;
      }

      .recent-section {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1.5rem;
      }

      .section-header h2 {
        margin: 0;
        font-size: 1.125rem;
        font-weight: 600;
        color: #1f2937;
      }

      .view-all {
        color: #667eea;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
      }

      .view-all:hover {
        text-decoration: underline;
      }

      .loading-container,
      .error-container,
      .empty-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 3rem 1rem;
        text-align: center;
      }

      .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid #e5e7eb;
        border-top-color: #667eea;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .loading-container p,
      .error-container p {
        margin: 1rem 0 0;
        color: #6b7280;
      }

      .error-container svg {
        color: #ef4444;
      }

      .error-container button {
        margin-top: 1rem;
        padding: 0.5rem 1rem;
        background: #667eea;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
      }

      .empty-container svg {
        color: #d1d5db;
      }

      .empty-container h3 {
        margin: 1rem 0 0.5rem;
        font-size: 1.125rem;
        color: #374151;
      }

      .empty-container p {
        margin: 0;
        color: #9ca3af;
      }

      .track-button {
        margin-top: 1rem;
        padding: 0.625rem 1.25rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 500;
        font-size: 0.875rem;
      }

      .packages-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .package-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        text-decoration: none;
        transition:
          border-color 0.2s,
          background 0.2s;
      }

      .package-item:hover {
        border-color: #667eea;
        background: #fafafa;
      }

      .package-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .package-icon.en-transito,
      .package-icon.recibido-origen {
        background: #fef3c7;
        color: #d97706;
      }

      .package-icon.entregado,
      .package-icon.llego-destino {
        background: #d1fae5;
        color: #059669;
      }

      .package-icon.pendiente {
        background: #e5e7eb;
        color: #6b7280;
      }

      .package-icon.cancelado,
      .package-icon.devuelto {
        background: #fee2e2;
        color: #dc2626;
      }

      .package-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .tracking-code {
        font-weight: 600;
        color: #1f2937;
        font-size: 0.875rem;
      }

      .destination {
        font-size: 0.8125rem;
        color: #6b7280;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .package-status {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.25rem;
      }

      .status-badge {
        padding: 0.25rem 0.625rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .status-badge.en-transito,
      .status-badge.recibido-origen {
        background: #fef3c7;
        color: #92400e;
      }

      .status-badge.entregado,
      .status-badge.llego-destino {
        background: #d1fae5;
        color: #065f46;
      }

      .status-badge.pendiente {
        background: #e5e7eb;
        color: #374151;
      }

      .status-badge.cancelado,
      .status-badge.devuelto {
        background: #fee2e2;
        color: #991b1b;
      }

      .date {
        font-size: 0.75rem;
        color: #9ca3af;
      }

      .arrow-icon {
        color: #9ca3af;
        flex-shrink: 0;
      }

      @media (max-width: 640px) {
        .package-item {
          flex-wrap: wrap;
        }

        .package-status {
          width: 100%;
          flex-direction: row;
          justify-content: space-between;
          margin-top: 0.5rem;
          padding-top: 0.5rem;
          border-top: 1px solid #f3f4f6;
        }

        .arrow-icon {
          display: none;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly packagesService = inject(CustomerPackagesService);

  state = signal<LoadingState>('loading');
  packages = signal<CustomerPackage[]>([]);
  totalPackages = signal(0);
  errorMessage = signal('');

  userName = computed(() => {
    const user = this.authService.currentUser();
    return user?.nombre?.split(' ')[0] || 'Usuario';
  });

  inTransitCount = computed(() => {
    return this.packages().filter(
      (p) => p.estado_actual === 'EN_TRANSITO' || p.estado_actual === 'RECIBIDO_ORIGEN',
    ).length;
  });

  deliveredCount = computed(() => {
    return this.packages().filter(
      (p) => p.estado_actual === 'ENTREGADO' || p.estado_actual === 'LLEGO_DESTINO',
    ).length;
  });

  ngOnInit(): void {
    this.loadPackages();
  }

  loadPackages(): void {
    this.state.set('loading');

    this.packagesService.getPackages({ limite: 5 }).subscribe({
      next: (response: PaginatedResponse<CustomerPackage>) => {
        this.packages.set(response.data);
        this.totalPackages.set(response.meta.total);
        this.state.set('success');
      },
      error: (error) => {
        this.errorMessage.set(error.message);
        this.state.set('error');
      },
    });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/_/g, '-');
  }

  formatStatus(status: string): string {
    const statusMap: Record<string, string> = {
      RECIBIDO_ORIGEN: 'Recibido',
      EN_TRANSITO: 'En transito',
      LLEGO_DESTINO: 'En destino',
      ENTREGADO: 'Entregado',
      EN_DEVOLUCION: 'En devolucion',
      DEVUELTO: 'Devuelto',
      CANCELADO: 'Cancelado',
    };
    return statusMap[status] || status;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    });
  }

  onPaqueteAsociado(paquete: CustomerPackage): void {
    // Recargar la lista de paquetes para incluir el nuevo
    this.loadPackages();
  }
}
