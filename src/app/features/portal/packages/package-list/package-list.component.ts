import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerPackagesService } from '../../../../core/services/customer-packages.service';
import { CustomerPackage, PaginationMeta, PackageFilters } from '../../../../shared/models';
import { PackageCardComponent } from '../package-card/package-card.component';

type LoadingState = 'loading' | 'success' | 'error' | 'empty';

@Component({
  selector: 'app-package-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, PackageCardComponent],
  template: `
    <div class="package-list-page">
      <header class="page-header">
        <h1>Mis Paquetes</h1>
        <div class="filters">
          <select [(ngModel)]="selectedEstado" (change)="onFilterChange()">
            <option value="">Todos los estados</option>
            <option value="RECIBIDO_ORIGEN">Recibido en origen</option>
            <option value="EN_TRANSITO">En transito</option>
            <option value="LLEGO_DESTINO">Llego a destino</option>
            <option value="ENTREGADO">Entregado</option>
            <option value="EN_DEVOLUCION">En devolucion</option>
            <option value="DEVUELTO">Devuelto</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
        </div>
      </header>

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

        @case ('empty') {
          <div class="empty-container">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
            <h3>No se encontraron paquetes</h3>
            @if (selectedEstado) {
              <p>No tienes paquetes con el estado seleccionado</p>
              <button (click)="clearFilters()">Ver todos</button>
            } @else {
              <p>Cuando tengas envios, apareceran aqui</p>
              <a routerLink="/tracking" class="track-button">Rastrear un paquete</a>
            }
          </div>
        }

        @case ('success') {
          <div class="packages-grid">
            @for (pkg of packages(); track pkg.id_paquete) {
              <a [routerLink]="['/portal/packages', pkg.id_paquete]" class="package-link">
                <app-package-card [package]="pkg" />
              </a>
            }
          </div>

          @if (pagination()) {
            <div class="pagination">
              <div class="pagination-info">
                Mostrando {{ paginationStart() }} - {{ paginationEnd() }} de {{ pagination()!.total }}
              </div>
              <div class="pagination-controls">
                <button
                  (click)="goToPage(pagination()!.pagina - 1)"
                  [disabled]="pagination()!.pagina <= 1"
                  class="pagination-button"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  Anterior
                </button>
                <span class="page-indicator">
                  Pagina {{ pagination()!.pagina }} de {{ pagination()!.totalPaginas }}
                </span>
                <button
                  (click)="goToPage(pagination()!.pagina + 1)"
                  [disabled]="pagination()!.pagina >= pagination()!.totalPaginas"
                  class="pagination-button"
                >
                  Siguiente
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          }
        }
      }
    </div>
  `,
  styles: [
    `
      .package-list-page {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .page-header h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
      }

      .filters select {
        padding: 0.625rem 2.5rem 0.625rem 1rem;
        font-size: 0.875rem;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: white;
        color: #374151;
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 0.75rem center;
      }

      .filters select:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      .loading-container,
      .error-container,
      .empty-container {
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
      .error-container p,
      .empty-container p {
        margin: 1rem 0 0;
        color: #6b7280;
      }

      .error-container svg {
        color: #ef4444;
      }

      .error-container button,
      .empty-container button {
        margin-top: 1rem;
        padding: 0.625rem 1.25rem;
        background: #667eea;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        font-size: 0.875rem;
        transition:
          background 0.2s,
          transform 0.2s;
      }

      .error-container button:hover,
      .empty-container button:hover {
        background: #5a6fd6;
      }

      .empty-container svg {
        color: #d1d5db;
      }

      .empty-container h3 {
        margin: 1rem 0 0.5rem;
        font-size: 1.125rem;
        color: #374151;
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

      .packages-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 1rem;
      }

      .package-link {
        text-decoration: none;
        display: block;
      }

      .pagination {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 1rem;
        padding: 1rem;
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      .pagination-info {
        font-size: 0.875rem;
        color: #6b7280;
      }

      .pagination-controls {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .pagination-button {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.5rem 0.875rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: #374151;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        cursor: pointer;
        transition:
          border-color 0.2s,
          background 0.2s;
      }

      .pagination-button:hover:not(:disabled) {
        border-color: #667eea;
        background: #f9fafb;
      }

      .pagination-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .page-indicator {
        font-size: 0.875rem;
        color: #6b7280;
      }

      @media (max-width: 640px) {
        .page-header {
          flex-direction: column;
          align-items: stretch;
        }

        .filters select {
          width: 100%;
        }

        .packages-grid {
          grid-template-columns: 1fr;
        }

        .pagination {
          flex-direction: column;
        }

        .pagination-controls {
          width: 100%;
          justify-content: space-between;
        }
      }
    `,
  ],
})
export class PackageListComponent implements OnInit {
  private readonly packagesService = inject(CustomerPackagesService);

  state = signal<LoadingState>('loading');
  packages = signal<CustomerPackage[]>([]);
  pagination = signal<PaginationMeta | null>(null);
  errorMessage = signal('');

  selectedEstado = '';
  currentPage = 1;
  readonly pageSize = 10;

  ngOnInit(): void {
    this.loadPackages();
  }

  loadPackages(): void {
    this.state.set('loading');

    const filters: PackageFilters = {
      pagina: this.currentPage,
      limite: this.pageSize,
    };

    if (this.selectedEstado) {
      filters.estado = this.selectedEstado;
    }

    this.packagesService.getPackages(filters).subscribe({
      next: (response) => {
        this.packages.set(response.data);
        this.pagination.set(response.meta);
        this.state.set(response.data.length === 0 ? 'empty' : 'success');
      },
      error: (error) => {
        this.errorMessage.set(error.message);
        this.state.set('error');
      },
    });
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadPackages();
  }

  clearFilters(): void {
    this.selectedEstado = '';
    this.currentPage = 1;
    this.loadPackages();
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadPackages();
  }

  paginationStart(): number {
    const meta = this.pagination();
    if (!meta) return 0;
    return (meta.pagina - 1) * meta.limite + 1;
  }

  paginationEnd(): number {
    const meta = this.pagination();
    if (!meta) return 0;
    return Math.min(meta.pagina * meta.limite, meta.total);
  }
}
