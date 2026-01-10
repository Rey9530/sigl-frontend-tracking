import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tracking-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="search-container">
      <div class="search-card">
        <div class="logo-section">
          <div class="logo">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <h1>Rastreo de Paquetes</h1>
          <p class="subtitle">Ingresa tu numero de guia para conocer el estado de tu envio</p>
        </div>

        <form [formGroup]="searchForm" (ngSubmit)="onSubmit()">
          <div class="input-group" [class.error]="showError()">
            <label for="trackingNumber">Numero de Tracking</label>
            <div class="input-wrapper">
              <input
                type="text"
                id="trackingNumber"
                formControlName="trackingNumber"
                placeholder="Ej: SV20260109SS01A3F7"
                [class.invalid]="showError()"
                (keyup)="onInputChange()"
              />
              <button
                type="submit"
                class="search-button"
                [disabled]="isLoading()"
              >
                @if (isLoading()) {
                  <span class="spinner"></span>
                } @else {
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                  </svg>
                }
              </button>
            </div>
            @if (showError()) {
              <span class="error-message">{{ getErrorMessage() }}</span>
            }
          </div>
        </form>

        <div class="help-text">
          <p>El numero de tracking se encuentra en tu recibo de envio</p>
          <p class="format-hint">Formato: SV + fecha + codigo de punto + identificador</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .search-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 1rem;
    }

    .search-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      padding: 2.5rem;
      width: 100%;
      max-width: 480px;
    }

    .logo-section {
      text-align: center;
      margin-bottom: 2rem;
    }

    .logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      color: white;
      margin-bottom: 1rem;
    }

    h1 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      color: #1f2937;
    }

    .subtitle {
      margin: 0.5rem 0 0;
      color: #6b7280;
      font-size: 0.95rem;
    }

    .input-group {
      margin-bottom: 1.5rem;
    }

    .input-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }

    .input-wrapper {
      display: flex;
      gap: 0.5rem;
    }

    input {
      flex: 1;
      padding: 0.875rem 1rem;
      font-size: 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
    }

    input:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    input.invalid {
      border-color: #ef4444;
    }

    input.invalid:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    .search-button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      border-radius: 10px;
      color: white;
      cursor: pointer;
      transition: transform 0.2s, opacity 0.2s;
    }

    .search-button:hover:not(:disabled) {
      transform: scale(1.05);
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
      to { transform: rotate(360deg); }
    }

    .error-message {
      display: block;
      margin-top: 0.5rem;
      color: #ef4444;
      font-size: 0.875rem;
    }

    .help-text {
      text-align: center;
      padding-top: 1rem;
      border-top: 1px solid #f3f4f6;
    }

    .help-text p {
      margin: 0;
      color: #9ca3af;
      font-size: 0.875rem;
    }

    .format-hint {
      margin-top: 0.25rem !important;
      font-size: 0.75rem !important;
      color: #d1d5db !important;
    }

    @media (max-width: 480px) {
      .search-card {
        padding: 1.5rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .logo {
        width: 64px;
        height: 64px;
      }

      .logo svg {
        width: 36px;
        height: 36px;
      }
    }
  `],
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
        [
          Validators.required,
          Validators.pattern(/^SV\d{8}[A-Z0-9]{8}$/i),
        ],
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
