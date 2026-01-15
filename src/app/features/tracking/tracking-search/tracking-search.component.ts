import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-tracking-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="landing-container">
      <div class="landing-content">
        <!-- Logo y Branding -->
        <header class="brand-header">
          <div class="logo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <span class="brand-name">SIGL</span>
        </header>

        <!-- Card Principal -->
        <main class="main-card">
          <div class="card-header">
            <h1>Rastreo de Paquetes</h1>
            <p>Ingresa tu numero de guia para conocer el estado de tu envio</p>
          </div>

          <!-- Formulario de Busqueda -->
          <form [formGroup]="searchForm" (ngSubmit)="onSubmit()" class="search-form">
            <div class="input-group" [class.has-error]="showError()">
              <label for="trackingNumber">Numero de Tracking</label>
              <input
                type="text"
                id="trackingNumber"
                formControlName="trackingNumber"
                placeholder="Ej: SV20260109SS01A3F7"
                [class.invalid]="showError()"
                (keyup)="onInputChange()"
                autocomplete="off"
                autocapitalize="characters"
              />
              @if (showError()) {
                <span class="error-text">{{ getErrorMessage() }}</span>
              }
            </div>

            <button type="submit" class="search-button" [disabled]="isLoading()">
              @if (isLoading()) {
                <span class="spinner"></span>
                <span>Buscando...</span>
              } @else {
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <span>Rastrear Paquete</span>
              }
            </button>
          </form>

          <!-- Texto de Ayuda -->
          <div class="help-section">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <p>El numero de tracking se encuentra en tu recibo de envio</p>
          </div>

          <!-- Separador -->
          <div class="divider">
            <span>o</span>
          </div>

          <!-- Acceso al Portal -->
          <div class="portal-section">
            <p class="portal-text">Ya tienes cuenta?</p>
            <a routerLink="/portal/login" class="portal-button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span>Acceder al Portal</span>
            </a>
            <p class="portal-hint">Gestiona todos tus envios desde un solo lugar</p>
          </div>
        </main>

        <!-- Footer -->
        <footer class="landing-footer">
          <p>Sistema Integral de Gestion Logistica</p>
        </footer>
      </div>
    </div>
  `,
  styles: [
    `
      /* ===== BASE MOBILE-FIRST STYLES ===== */
      :host {
        display: block;
        min-height: 100vh;
        min-height: 100dvh;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      .landing-container {
        min-height: 100vh;
        min-height: 100dvh;
        padding: 1rem;
        padding-top: max(1rem, env(safe-area-inset-top));
        padding-bottom: max(1rem, env(safe-area-inset-bottom));
        padding-left: max(1rem, env(safe-area-inset-left));
        padding-right: max(1rem, env(safe-area-inset-right));
        display: flex;
        flex-direction: column;
      }

      .landing-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        max-width: 440px;
        width: 100%;
        margin: 0 auto;
      }

      /* ===== HEADER / BRAND ===== */
      .brand-header {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 1rem 0 1.5rem;
      }

      .logo {
        width: 48px;
        height: 48px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
      }

      .brand-name {
        font-size: 1.5rem;
        font-weight: 700;
        color: white;
        letter-spacing: 0.05em;
      }

      /* ===== MAIN CARD ===== */
      .main-card {
        flex: 1;
        background: white;
        border-radius: 24px;
        padding: 1.5rem;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        display: flex;
        flex-direction: column;
      }

      .card-header {
        text-align: center;
        margin-bottom: 1.5rem;
      }

      .card-header h1 {
        margin: 0 0 0.5rem;
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
      }

      .card-header p {
        margin: 0;
        font-size: 0.9375rem;
        color: #6b7280;
        line-height: 1.4;
      }

      /* ===== SEARCH FORM ===== */
      .search-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .input-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .input-group label {
        font-size: 0.875rem;
        font-weight: 600;
        color: #374151;
      }

      .input-group input {
        width: 100%;
        height: 56px;
        padding: 0 1rem;
        font-size: 1rem;
        border: 2px solid #e5e7eb;
        border-radius: 14px;
        outline: none;
        transition:
          border-color 0.2s,
          box-shadow 0.2s;
        text-transform: uppercase;
        box-sizing: border-box;
        -webkit-appearance: none;
      }

      .input-group input:focus {
        border-color: #667eea;
        box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
      }

      .input-group input.invalid {
        border-color: #ef4444;
      }

      .input-group input.invalid:focus {
        box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.15);
      }

      .input-group input::placeholder {
        color: #9ca3af;
        text-transform: none;
      }

      .error-text {
        font-size: 0.8125rem;
        color: #ef4444;
      }

      .search-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        width: 100%;
        height: 56px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-size: 1rem;
        font-weight: 600;
        border: none;
        border-radius: 14px;
        cursor: pointer;
        transition:
          transform 0.2s,
          opacity 0.2s;
        -webkit-tap-highlight-color: transparent;
      }

      .search-button:hover:not(:disabled) {
        transform: scale(1.02);
      }

      .search-button:active:not(:disabled) {
        transform: scale(0.98);
      }

      .search-button:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .spinner {
        width: 20px;
        height: 20px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* ===== HELP SECTION ===== */
      .help-section {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        margin-top: 1rem;
        padding: 0.75rem;
        background: #f9fafb;
        border-radius: 10px;
      }

      .help-section svg {
        color: #9ca3af;
        flex-shrink: 0;
      }

      .help-section p {
        margin: 0;
        font-size: 0.8125rem;
        color: #6b7280;
      }

      /* ===== DIVIDER ===== */
      .divider {
        display: flex;
        align-items: center;
        margin: 1.5rem 0;
      }

      .divider::before,
      .divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: #e5e7eb;
      }

      .divider span {
        padding: 0 1rem;
        font-size: 0.8125rem;
        color: #9ca3af;
        font-weight: 500;
      }

      /* ===== PORTAL SECTION ===== */
      .portal-section {
        text-align: center;
      }

      .portal-text {
        margin: 0 0 0.75rem;
        font-size: 0.9375rem;
        color: #374151;
        font-weight: 500;
      }

      .portal-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        width: 100%;
        height: 52px;
        background: white;
        color: #667eea;
        font-size: 1rem;
        font-weight: 600;
        text-decoration: none;
        border: 2px solid #667eea;
        border-radius: 14px;
        transition:
          background 0.2s,
          color 0.2s,
          transform 0.2s;
        -webkit-tap-highlight-color: transparent;
      }

      .portal-button:hover {
        background: #667eea;
        color: white;
      }

      .portal-button:active {
        transform: scale(0.98);
      }

      .portal-hint {
        margin: 0.75rem 0 0;
        font-size: 0.8125rem;
        color: #9ca3af;
      }

      /* ===== FOOTER ===== */
      .landing-footer {
        padding: 1.5rem 0 0.5rem;
        text-align: center;
      }

      .landing-footer p {
        margin: 0;
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.7);
      }

      /* ===== TABLET AND UP ===== */
      @media (min-width: 481px) {
        .landing-container {
          padding: 2rem;
          justify-content: center;
        }

        .landing-content {
          flex: initial;
        }

        .main-card {
          padding: 2rem;
        }

        .card-header h1 {
          font-size: 1.75rem;
        }

        .brand-header {
          padding: 1.5rem 0 2rem;
        }

        .logo {
          width: 56px;
          height: 56px;
          border-radius: 14px;
        }

        .logo svg {
          width: 32px;
          height: 32px;
        }

        .brand-name {
          font-size: 1.75rem;
        }
      }

      /* ===== DESKTOP ===== */
      @media (min-width: 768px) {
        .main-card {
          padding: 2.5rem;
        }
      }
    `,
  ],
})
export class TrackingSearchComponent {
  searchForm: FormGroup;
  isLoading = signal(false);
  submitted = signal(false);

  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.searchForm = this.fb.group({
      trackingNumber: [
        '',
        [Validators.required, Validators.pattern(/^SV\d{8}[A-Z0-9]{8}$/i)],
      ],
    });
  }

  showError(): boolean {
    const control = this.searchForm.get('trackingNumber');
    return this.submitted() && !!control?.invalid;
  }

  getErrorMessage(): string {
    const control = this.searchForm.get('trackingNumber');
    if (control?.hasError('required')) {
      return 'Por favor ingresa un numero de tracking';
    }
    if (control?.hasError('pattern')) {
      return 'Formato invalido. Debe ser SV seguido de 16 caracteres';
    }
    return '';
  }

  onInputChange(): void {
    this.submitted.set(false);
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.searchForm.valid) {
      const trackingNumber = this.searchForm.value.trackingNumber.toUpperCase();
      this.router.navigate(['/tracking', trackingNumber]);
    }
  }
}
