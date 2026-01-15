import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CustomerPackagesService } from '../../../../core/services/customer-packages.service';
import { CustomerPackageDetail } from '../../../../shared/models';

type LoadingState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-package-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="package-detail-page">
      <a routerLink="/portal/packages" class="back-link">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Volver a mis paquetes
      </a>

      @switch (state()) {
        @case ('loading') {
          <div class="loading-container">
            <div class="spinner"></div>
            <p>Cargando detalles del paquete...</p>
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
            <button (click)="loadPackage()">Reintentar</button>
          </div>
        }

        @case ('success') {
          @if (package()) {
            <div class="detail-content">
              <div class="main-info">
                <div class="status-header">
                  <div class="status-icon" [class]="getStatusClass()">
                    @switch (getStatusClass()) {
                      @case ('entregado') {
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                          <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                      }
                      @case ('en-transito') {
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                      }
                      @default {
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        </svg>
                      }
                    }
                  </div>
                  <div class="status-info">
                    <span class="status-label" [class]="getStatusClass()">{{ formatStatus() }}</span>
                    <span class="tracking-code">{{ package()!.codigo_rastreo }}</span>
                  </div>
                </div>

                <div class="route-section">
                  <div class="route-point">
                    <div class="point-marker origin"></div>
                    <div class="point-info">
                      <span class="point-label">Origen</span>
                      <span class="point-name">{{ package()!.punto_origen.nombre }}</span>
                      @if (package()!.punto_origen.ciudad) {
                        <span class="point-city">{{ package()!.punto_origen.ciudad }}</span>
                      }
                    </div>
                  </div>
                  <div class="route-line"></div>
                  <div class="route-point">
                    <div class="point-marker destination"></div>
                    <div class="point-info">
                      <span class="point-label">Destino</span>
                      <span class="point-name">{{ package()!.punto_destino.nombre }}</span>
                      @if (package()!.punto_destino.ciudad) {
                        <span class="point-city">{{ package()!.punto_destino.ciudad }}</span>
                      }
                    </div>
                  </div>
                </div>

                <div class="info-grid">
                  <div class="info-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <div>
                      <span class="info-label">Destinatario</span>
                      <span class="info-value">{{ package()!.destinatario_nombre }}</span>
                    </div>
                  </div>
                  <div class="info-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <div>
                      <span class="info-label">Telefono</span>
                      <span class="info-value">{{ package()!.destinatario_telefono }}</span>
                    </div>
                  </div>
                  <div class="info-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <div>
                      <span class="info-label">Fecha de envio</span>
                      <span class="info-value">{{ formatDate(package()!.creado_en) }}</span>
                    </div>
                  </div>
                </div>

                @if (package()!.descripcion) {
                  <div class="description-section">
                    <h3>Descripcion</h3>
                    <p>{{ package()!.descripcion }}</p>
                  </div>
                }
              </div>

              <div class="timeline-section">
                <h2>Historial de seguimiento</h2>
                @if (package()!.historial.length === 0) {
                  <div class="no-history">
                    <p>No hay eventos de seguimiento registrados</p>
                  </div>
                } @else {
                  <div class="timeline">
                    @for (event of package()!.historial; track $index; let first = $first) {
                      <div class="timeline-item" [class.active]="first">
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                          <div class="timeline-header">
                            <span class="event-status">{{ formatEventStatus(event.estado) }}</span>
                            <span class="event-date">{{ formatDateTime(event.fecha) }}</span>
                          </div>
                          @if (event.descripcion) {
                            <p class="event-description">{{ event.descripcion }}</p>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }
        }
      }
    </div>
  `,
  styles: [
    `
      .package-detail-page {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        color: #6b7280;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        transition: color 0.2s;
      }

      .back-link:hover {
        color: #374151;
      }

      .loading-container,
      .error-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4rem 1rem;
        text-align: center;
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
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
        padding: 0.625rem 1.25rem;
        background: #667eea;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
      }

      .detail-content {
        display: grid;
        grid-template-columns: 1fr 380px;
        gap: 1.5rem;
      }

      .main-info {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        padding: 1.5rem;
      }

      .status-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding-bottom: 1.5rem;
        border-bottom: 1px solid #f3f4f6;
        margin-bottom: 1.5rem;
      }

      .status-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .status-icon.en-transito,
      .status-icon.recibido-origen {
        background: #fef3c7;
        color: #d97706;
      }

      .status-icon.entregado,
      .status-icon.llego-destino {
        background: #d1fae5;
        color: #059669;
      }

      .status-icon.pendiente {
        background: #e5e7eb;
        color: #6b7280;
      }

      .status-icon.cancelado,
      .status-icon.devuelto,
      .status-icon.en-devolucion {
        background: #fee2e2;
        color: #dc2626;
      }

      .status-info {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .status-label {
        font-size: 1.25rem;
        font-weight: 600;
      }

      .status-label.en-transito,
      .status-label.recibido-origen {
        color: #92400e;
      }

      .status-label.entregado,
      .status-label.llego-destino {
        color: #065f46;
      }

      .status-label.pendiente {
        color: #374151;
      }

      .status-label.cancelado,
      .status-label.devuelto,
      .status-label.en-devolucion {
        color: #991b1b;
      }

      .tracking-code {
        font-family: monospace;
        font-size: 0.875rem;
        color: #6b7280;
      }

      .route-section {
        display: flex;
        align-items: stretch;
        gap: 1rem;
        padding: 1.5rem 0;
        border-bottom: 1px solid #f3f4f6;
        margin-bottom: 1.5rem;
      }

      .route-point {
        flex: 1;
        display: flex;
        gap: 0.75rem;
      }

      .point-marker {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        margin-top: 4px;
        flex-shrink: 0;
      }

      .point-marker.origin {
        background: #667eea;
      }

      .point-marker.destination {
        background: #059669;
      }

      .point-info {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }

      .point-label {
        font-size: 0.625rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #9ca3af;
      }

      .point-name {
        font-weight: 500;
        color: #1f2937;
      }

      .point-city {
        font-size: 0.875rem;
        color: #6b7280;
      }

      .route-line {
        width: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-top: 2px dashed #e5e7eb;
        margin-top: 8px;
        height: 0;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 1rem;
      }

      .info-item {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 0.75rem;
        background: #f9fafb;
        border-radius: 8px;
      }

      .info-item svg {
        color: #6b7280;
        flex-shrink: 0;
        margin-top: 2px;
      }

      .info-item > div {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }

      .info-label {
        font-size: 0.75rem;
        color: #9ca3af;
      }

      .info-value {
        font-size: 0.875rem;
        font-weight: 500;
        color: #374151;
      }

      .description-section {
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid #f3f4f6;
      }

      .description-section h3 {
        margin: 0 0 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        color: #374151;
      }

      .description-section p {
        margin: 0;
        font-size: 0.875rem;
        color: #6b7280;
        line-height: 1.5;
      }

      .timeline-section {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        padding: 1.5rem;
      }

      .timeline-section h2 {
        margin: 0 0 1.5rem;
        font-size: 1rem;
        font-weight: 600;
        color: #1f2937;
      }

      .no-history {
        text-align: center;
        padding: 2rem;
        color: #9ca3af;
      }

      .timeline {
        display: flex;
        flex-direction: column;
      }

      .timeline-item {
        display: flex;
        gap: 1rem;
        padding-bottom: 1.5rem;
        position: relative;
      }

      .timeline-item:last-child {
        padding-bottom: 0;
      }

      .timeline-item:not(:last-child)::before {
        content: '';
        position: absolute;
        left: 5px;
        top: 16px;
        bottom: 0;
        width: 2px;
        background: #e5e7eb;
      }

      .timeline-marker {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #e5e7eb;
        flex-shrink: 0;
        margin-top: 4px;
        z-index: 1;
      }

      .timeline-item.active .timeline-marker {
        background: #667eea;
      }

      .timeline-content {
        flex: 1;
        min-width: 0;
      }

      .timeline-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .event-status {
        font-weight: 500;
        font-size: 0.875rem;
        color: #374151;
      }

      .event-date {
        font-size: 0.75rem;
        color: #9ca3af;
      }

      .event-description {
        margin: 0.375rem 0 0;
        font-size: 0.8125rem;
        color: #6b7280;
        line-height: 1.4;
      }

      @media (max-width: 900px) {
        .detail-content {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .route-section {
          flex-direction: column;
          gap: 1.5rem;
        }

        .route-line {
          display: none;
        }

        .info-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class PackageDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly packagesService = inject(CustomerPackagesService);

  state = signal<LoadingState>('loading');
  package = signal<CustomerPackageDetail | null>(null);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadPackage();
  }

  loadPackage(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (isNaN(id)) {
      this.errorMessage.set('ID de paquete invalido');
      this.state.set('error');
      return;
    }

    this.state.set('loading');

    this.packagesService.getPackageDetail(id).subscribe({
      next: (pkg) => {
        this.package.set(pkg);
        this.state.set('success');
      },
      error: (error) => {
        this.errorMessage.set(error.message);
        this.state.set('error');
      },
    });
  }

  getStatusClass(): string {
    return this.package()?.estado_actual.toLowerCase().replace(/_/g, '-') || '';
  }

  formatStatus(): string {
    const status = this.package()?.estado_actual;
    const statusMap: Record<string, string> = {
      RECIBIDO_ORIGEN: 'Recibido en origen',
      EN_TRANSITO: 'En transito',
      LLEGO_DESTINO: 'Llego a destino',
      ENTREGADO: 'Entregado',
      EN_DEVOLUCION: 'En devolucion',
      DEVUELTO: 'Devuelto',
      CANCELADO: 'Cancelado',
    };
    return statusMap[status || ''] || status || '';
  }

  formatEventStatus(status: string): string {
    const statusMap: Record<string, string> = {
      RECIBIDO_ORIGEN: 'Recibido en origen',
      EN_TRANSITO: 'En transito',
      LLEGO_DESTINO: 'Llego a destino',
      ENTREGADO: 'Entregado',
      EN_DEVOLUCION: 'En devolucion',
      DEVUELTO: 'Devuelto',
      CANCELADO: 'Cancelado',
    };
    return statusMap[status] || status;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  formatDateTime(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
