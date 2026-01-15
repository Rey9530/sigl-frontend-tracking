import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerPackage } from '../../../../shared/models';

@Component({
  selector: 'app-package-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="package-card">
      <div class="card-header">
        <div class="tracking-info">
          <span class="tracking-code">{{ package.codigo_rastreo }}</span>
          <span class="status-badge" [class]="getStatusClass()">
            {{ formatStatus() }}
          </span>
        </div>
        <span class="date">{{ formatDate() }}</span>
      </div>

      <div class="card-body">
        <div class="route">
          <div class="point origin">
            <span class="point-label">Origen</span>
            <span class="point-name">{{ package.punto_origen.nombre }}</span>
            @if (package.punto_origen.ciudad) {
              <span class="point-city">{{ package.punto_origen.ciudad }}</span>
            }
          </div>
          <div class="route-line">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </div>
          <div class="point destination">
            <span class="point-label">Destino</span>
            <span class="point-name">{{ package.punto_destino.nombre }}</span>
            @if (package.punto_destino.ciudad) {
              <span class="point-city">{{ package.punto_destino.ciudad }}</span>
            }
          </div>
        </div>

        <div class="recipient">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>{{ package.destinatario_nombre }}</span>
        </div>

        @if (package.descripcion) {
          <div class="description">
            {{ package.descripcion }}
          </div>
        }
      </div>

      <div class="card-footer">
        <span class="view-details">Ver detalles</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </div>
    </div>
  `,
  styles: [
    `
      .package-card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        overflow: hidden;
        cursor: pointer;
        transition:
          box-shadow 0.2s,
          transform 0.2s;
      }

      .package-card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transform: translateY(-2px);
      }

      .card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        padding: 1rem 1rem 0.75rem;
        border-bottom: 1px solid #f3f4f6;
      }

      .tracking-info {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .tracking-code {
        font-weight: 600;
        font-size: 0.95rem;
        color: #1f2937;
        font-family: monospace;
      }

      .status-badge {
        display: inline-block;
        padding: 0.25rem 0.625rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
        width: fit-content;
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
      .status-badge.devuelto,
      .status-badge.en-devolucion {
        background: #fee2e2;
        color: #991b1b;
      }

      .date {
        font-size: 0.75rem;
        color: #9ca3af;
      }

      .card-body {
        padding: 1rem;
      }

      .route {
        display: flex;
        align-items: stretch;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .point {
        flex: 1;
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
        font-size: 0.875rem;
        font-weight: 500;
        color: #374151;
      }

      .point-city {
        font-size: 0.75rem;
        color: #6b7280;
      }

      .route-line {
        display: flex;
        align-items: center;
        color: #d1d5db;
        padding-top: 0.75rem;
      }

      .recipient {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8125rem;
        color: #6b7280;
        padding: 0.625rem;
        background: #f9fafb;
        border-radius: 8px;
      }

      .recipient svg {
        flex-shrink: 0;
      }

      .description {
        margin-top: 0.75rem;
        font-size: 0.8125rem;
        color: #6b7280;
        line-height: 1.4;
      }

      .card-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
        background: #f9fafb;
        border-top: 1px solid #f3f4f6;
      }

      .view-details {
        font-size: 0.8125rem;
        font-weight: 500;
        color: #667eea;
      }

      .card-footer svg {
        color: #667eea;
      }
    `,
  ],
})
export class PackageCardComponent {
  @Input({ required: true }) package!: CustomerPackage;

  getStatusClass(): string {
    return this.package.estado_actual.toLowerCase().replace(/_/g, '-');
  }

  formatStatus(): string {
    const statusMap: Record<string, string> = {
      RECIBIDO_ORIGEN: 'Recibido',
      EN_TRANSITO: 'En transito',
      LLEGO_DESTINO: 'En destino',
      ENTREGADO: 'Entregado',
      EN_DEVOLUCION: 'En devolucion',
      DEVUELTO: 'Devuelto',
      CANCELADO: 'Cancelado',
    };
    return statusMap[this.package.estado_actual] || this.package.estado_actual;
  }

  formatDate(): string {
    const date = new Date(this.package.creado_en);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
