import { Component, signal, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CustomerPackagesService } from '../../../../core/services/customer-packages.service';
import { CustomerPackage } from '../../../../shared/models';

type AsociarState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-asociar-paquete',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="asociar-card">
      <div class="card-header">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          <line x1="12" y1="22" x2="12" y2="12"></line>
          <path d="M12 8l7-4"></path>
        </svg>
        <div>
          <h3>Agregar Paquete</h3>
          <p>Asocia un paquete a tu cuenta con el codigo de rastreo</p>
        </div>
      </div>

      @switch (state()) {
        @case ('success') {
          <div class="success-message">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>{{ successMessage() }}</span>
          </div>
          <button type="button" class="add-another-btn" (click)="resetForm()">
            Agregar otro paquete
          </button>
        }

        @default {
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="asociar-form">
            <div class="input-group" [class.has-error]="showError()">
              <div class="input-wrapper">
                <input
                  type="text"
                  formControlName="codigoRastreo"
                  placeholder="Ej: A1B2C3"
                  [class.invalid]="showError()"
                  autocomplete="off"
                  autocapitalize="characters"
                />
                <button
                  type="submit"
                  class="submit-btn"
                  [disabled]="state() === 'loading'"
                >
                  @if (state() === 'loading') {
                    <span class="spinner"></span>
                  } @else {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  }
                </button>
              </div>
              @if (showError()) {
                <span class="error-text">{{ getErrorMessage() }}</span>
              }
              @if (state() === 'error') {
                <span class="error-text api-error">{{ errorMessage() }}</span>
              }
            </div>
          </form>
        }
      }
    </div>
  `,
  styles: [
    `
      .asociar-card {
        background: white;
        border-radius: 12px;
        padding: 1.25rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        border: 2px dashed #e5e7eb;
        transition: border-color 0.2s;
      }

      .asociar-card:focus-within {
        border-color: #667eea;
      }

      .card-header {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .card-header svg {
        color: #667eea;
        flex-shrink: 0;
        margin-top: 2px;
      }

      .card-header h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        color: #1f2937;
      }

      .card-header p {
        margin: 0.25rem 0 0;
        font-size: 0.8125rem;
        color: #6b7280;
      }

      .asociar-form {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .input-group {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }

      .input-wrapper {
        display: flex;
        gap: 0.5rem;
      }

      .input-wrapper input {
        flex: 1;
        height: 44px;
        padding: 0 0.875rem;
        font-size: 0.9375rem;
        border: 1.5px solid #e5e7eb;
        border-radius: 10px;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
        text-transform: uppercase;
        min-width: 0;
      }

      .input-wrapper input:focus {
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      .input-wrapper input.invalid {
        border-color: #ef4444;
      }

      .input-wrapper input::placeholder {
        text-transform: none;
        color: #9ca3af;
      }

      .submit-btn {
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        flex-shrink: 0;
        transition: opacity 0.2s, transform 0.2s;
      }

      .submit-btn:hover:not(:disabled) {
        transform: scale(1.05);
      }

      .submit-btn:active:not(:disabled) {
        transform: scale(0.95);
      }

      .submit-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .spinner {
        width: 18px;
        height: 18px;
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

      .error-text {
        font-size: 0.75rem;
        color: #ef4444;
      }

      .error-text.api-error {
        margin-top: 0.25rem;
      }

      .success-message {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem;
        background: #ecfdf5;
        border-radius: 8px;
        margin-bottom: 0.75rem;
      }

      .success-message svg {
        color: #10b981;
        flex-shrink: 0;
      }

      .success-message span {
        font-size: 0.875rem;
        color: #065f46;
        font-weight: 500;
      }

      .add-another-btn {
        width: 100%;
        padding: 0.625rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: #667eea;
        background: transparent;
        border: 1.5px solid #667eea;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
      }

      .add-another-btn:hover {
        background: #667eea;
        color: white;
      }
    `,
  ],
})
export class AsociarPaqueteComponent {
  private readonly fb = inject(FormBuilder);
  private readonly packagesService = inject(CustomerPackagesService);

  paqueteAsociado = output<CustomerPackage>();

  state = signal<AsociarState>('idle');
  errorMessage = signal('');
  successMessage = signal('');
  submitted = signal(false);

  form = this.fb.group({
    codigoRastreo: [
      '',
      [Validators.required, Validators.pattern(/^[A-Z0-9]{6}$/i)],
    ],
  });

  showError(): boolean {
    const control = this.form.get('codigoRastreo');
    return this.submitted() && !!control?.invalid;
  }

  getErrorMessage(): string {
    const control = this.form.get('codigoRastreo');
    if (control?.hasError('required')) {
      return 'Ingresa el codigo de rastreo';
    }
    if (control?.hasError('pattern')) {
      return 'Formato invalido (debe ser 6 caracteres)';
    }
    return '';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.state.set('idle');

    if (this.form.invalid) {
      return;
    }

    const codigo = this.form.value.codigoRastreo?.toUpperCase() || '';
    this.state.set('loading');

    this.packagesService.asociarPaquete(codigo).subscribe({
      next: (response) => {
        this.state.set('success');
        this.successMessage.set(response.message);
        this.paqueteAsociado.emit(response.paquete);
      },
      error: (error) => {
        this.state.set('error');
        this.errorMessage.set(error.message);
      },
    });
  }

  resetForm(): void {
    this.form.reset();
    this.submitted.set(false);
    this.state.set('idle');
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
