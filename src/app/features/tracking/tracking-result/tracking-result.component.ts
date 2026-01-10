import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TrackingService, TrackingError } from '../../../core/services/tracking.service';
import { TrackingResponse, TrackingHistoryResponse, TrackingEvent } from '../../../shared/models';
import { TrackingTimelineComponent } from '../tracking-timeline/tracking-timeline.component';

type LoadingState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-tracking-result',
  standalone: true,
  imports: [CommonModule, RouterLink, TrackingTimelineComponent],
  template: `
    <div class="result-container">
      <header class="header">
        <a routerLink="/tracking" class="back-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m15 18-6-6 6-6"></path>
          </svg>
          Nueva busqueda
        </a>
      </header>

      @switch (state()) {
        @case ('loading') {
          <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Buscando paquete...</p>
          </div>
        }

        @case ('error') {
          <div class="error-container">
            <div class="error-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h2>{{ errorMessage() }}</h2>
            <p>Verifica que el numero de tracking sea correcto e intenta de nuevo.</p>
            <a routerLink="/tracking" class="retry-button">Buscar otro paquete</a>
          </div>
        }

        @case ('success') {
          @if (tracking()) {
            <div class="content">
              <div class="status-card" [class]="tracking()!.status">
                <div class="status-header">
                  <span class="tracking-number">{{ tracking()!.trackingNumber }}</span>
                  <span class="status-badge" [class]="tracking()!.status">
                    {{ getStatusLabel(tracking()!.status) }}
                  </span>
                </div>

                <div class="status-icon">
                  @switch (tracking()!.status) {
                    @case ('pending') {
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M12 6v6l4 2"></path>
                      </svg>
                    }
                    @case ('in_transit') {
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <rect x="1" y="3" width="15" height="13"></rect>
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                        <circle cx="5.5" cy="18.5" r="2.5"></circle>
                        <circle cx="18.5" cy="18.5" r="2.5"></circle>
                      </svg>
                    }
                    @case ('delivered') {
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                      </svg>
                    }
                    @case ('exception') {
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                        <line x1="12" y1="9" x2="12" y2="13"></line>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                      </svg>
                    }
                  }
                </div>

                <h2 class="status-title">{{ getStatusTitle(tracking()!.status) }}</h2>
                <p class="location">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  {{ tracking()!.currentLocation }}
                </p>
              </div>

              <div class="details-card">
                <h3>Detalles del Envio</h3>
                <div class="details-grid">
                  <div class="detail-item">
                    <span class="detail-label">Destinatario</span>
                    <span class="detail-value">{{ tracking()!.recipient.name || 'No especificado' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Ciudad destino</span>
                    <span class="detail-value">{{ tracking()!.recipient.city || 'No especificada' }}</span>
                  </div>
                  @if (tracking()!.estimatedDelivery) {
                    <div class="detail-item">
                      <span class="detail-label">Entrega estimada</span>
                      <span class="detail-value">{{ tracking()!.estimatedDelivery }}</span>
                    </div>
                  }
                  @if (tracking()!.carrier) {
                    <div class="detail-item">
                      <span class="detail-label">Transportista</span>
                      <span class="detail-value">{{ tracking()!.carrier }}</span>
                    </div>
                  }
                </div>
              </div>

              @if (history()) {
                <app-tracking-timeline [events]="history()!.events" />
              }
            </div>
          }
        }
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: #f3f4f6;
    }

    .result-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 1rem;
    }

    .header {
      padding: 1rem 0;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: #6b7280;
      text-decoration: none;
      font-size: 0.95rem;
      transition: color 0.2s;
    }

    .back-link:hover {
      color: #374151;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
    }

    .loading-spinner {
      width: 48px;
      height: 48px;
      border: 4px solid #e5e7eb;
      border-top-color: #667eea;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .loading-container p {
      color: #6b7280;
    }

    .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
      background: white;
      border-radius: 12px;
      margin-top: 1rem;
    }

    .error-icon {
      color: #ef4444;
      margin-bottom: 1rem;
    }

    .error-container h2 {
      margin: 0 0 0.5rem;
      color: #1f2937;
      font-size: 1.25rem;
    }

    .error-container p {
      margin: 0 0 1.5rem;
      color: #6b7280;
    }

    .retry-button {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: transform 0.2s;
    }

    .retry-button:hover {
      transform: scale(1.02);
    }

    .content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .status-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .tracking-number {
      font-family: monospace;
      font-size: 0.875rem;
      color: #6b7280;
      background: #f3f4f6;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .status-badge {
      padding: 0.375rem 0.875rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-badge.in_transit {
      background: #dbeafe;
      color: #1e40af;
    }

    .status-badge.delivered {
      background: #d1fae5;
      color: #065f46;
    }

    .status-badge.exception {
      background: #fee2e2;
      color: #991b1b;
    }

    .status-icon {
      margin-bottom: 1rem;
    }

    .status-card.pending .status-icon {
      color: #f59e0b;
    }

    .status-card.in_transit .status-icon {
      color: #3b82f6;
    }

    .status-card.delivered .status-icon {
      color: #10b981;
    }

    .status-card.exception .status-icon {
      color: #ef4444;
    }

    .status-title {
      margin: 0 0 0.5rem;
      font-size: 1.5rem;
      font-weight: 600;
      color: #1f2937;
    }

    .location {
      margin: 0;
      color: #6b7280;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .details-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .details-card h3 {
      margin: 0 0 1rem;
      font-size: 1.125rem;
      font-weight: 600;
      color: #1f2937;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .detail-label {
      font-size: 0.75rem;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-value {
      font-size: 0.95rem;
      color: #1f2937;
      font-weight: 500;
    }

    @media (max-width: 480px) {
      .status-header {
        flex-direction: column;
        gap: 0.75rem;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class TrackingResultComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private trackingService = inject(TrackingService);

  state = signal<LoadingState>('loading');
  tracking = signal<TrackingResponse | null>(null);
  history = signal<TrackingHistoryResponse | null>(null);
  errorMessage = signal('');

  ngOnInit(): void {
    const trackingNumber = this.route.snapshot.paramMap.get('trackingNumber');

    if (!trackingNumber) {
      this.router.navigate(['/tracking']);
      return;
    }

    this.loadTrackingData(trackingNumber);
  }

  private loadTrackingData(trackingNumber: string): void {
    this.state.set('loading');

    forkJoin({
      tracking: this.trackingService.getTracking(trackingNumber),
      history: this.trackingService.getTrackingHistory(trackingNumber),
    }).subscribe({
      next: (result) => {
        this.tracking.set(result.tracking);
        this.history.set(result.history);
        this.state.set('success');
      },
      error: (error: TrackingError) => {
        this.errorMessage.set(error.message);
        this.state.set('error');
      },
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      in_transit: 'En Transito',
      delivered: 'Entregado',
      exception: 'Excepcion',
    };
    return labels[status] || status;
  }

  getStatusTitle(status: string): string {
    const titles: Record<string, string> = {
      pending: 'Tu paquete esta siendo procesado',
      in_transit: 'Tu paquete esta en camino',
      delivered: 'Tu paquete fue entregado',
      exception: 'Hay un problema con tu envio',
    };
    return titles[status] || 'Estado desconocido';
  }
}
