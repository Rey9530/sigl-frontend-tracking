import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthError } from '../../../../shared/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="logo-section">
          <div class="logo">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
          <h1>Crear Cuenta</h1>
          <p class="subtitle">Registrate para acceder al portal de clientes</p>
        </div>

        @if (successMessage()) {
          <div class="success-alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <div>
              <strong>Registro exitoso</strong>
              <p>{{ successMessage() }}</p>
            </div>
          </div>
        }

        @if (errorMessage()) {
          <div class="error-alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{{ errorMessage() }}</span>
          </div>
        }

        @if (!successMessage()) {
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <div class="input-group">
              <label for="nombre">Nombre completo</label>
              <input
                type="text"
                id="nombre"
                formControlName="nombre"
                placeholder="Ej: Maria Lopez"
                [class.invalid]="showFieldError('nombre')"
              />
              @if (showFieldError('nombre')) {
                <span class="error-message">{{ getFieldError('nombre') }}</span>
              }
            </div>

            <div class="input-group">
              <label for="email">Correo electronico</label>
              <input
                type="email"
                id="email"
                formControlName="email"
                placeholder="tu@email.com"
                [class.invalid]="showFieldError('email')"
              />
              @if (showFieldError('email')) {
                <span class="error-message">{{ getFieldError('email') }}</span>
              }
            </div>

            <div class="input-group">
              <label for="telefono">Telefono</label>
              <input
                type="tel"
                id="telefono"
                formControlName="telefono"
                placeholder="7777-1234"
                [class.invalid]="showFieldError('telefono')"
              />
              @if (showFieldError('telefono')) {
                <span class="error-message">{{ getFieldError('telefono') }}</span>
              }
              <span class="hint">Debe coincidir con el telefono de tus envios</span>
            </div>

            <div class="input-group">
              <label for="password">Contrasena</label>
              <input
                type="password"
                id="password"
                formControlName="password"
                placeholder="Minimo 8 caracteres"
                [class.invalid]="showFieldError('password')"
              />
              @if (showFieldError('password')) {
                <span class="error-message">{{ getFieldError('password') }}</span>
              }
            </div>

            <button type="submit" class="submit-button" [disabled]="isLoading()">
              @if (isLoading()) {
                <span class="spinner"></span>
                Registrando...
              } @else {
                Crear cuenta
              }
            </button>
          </form>
        }

        <div class="auth-footer">
          <p>Ya tienes cuenta? <a routerLink="/portal/login">Inicia sesion</a></p>
          <a routerLink="/tracking" class="tracking-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
            Rastrear sin cuenta
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      .auth-container {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 1rem;
      }

      .auth-card {
        background: white;
        border-radius: 16px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        padding: 2.5rem;
        width: 100%;
        max-width: 420px;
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

      .success-alert {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #16a34a;
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 1.5rem;
      }

      .success-alert svg {
        flex-shrink: 0;
        margin-top: 2px;
      }

      .success-alert strong {
        display: block;
        margin-bottom: 0.25rem;
      }

      .success-alert p {
        margin: 0;
        font-size: 0.875rem;
        color: #15803d;
      }

      .error-alert {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #dc2626;
        padding: 0.875rem 1rem;
        border-radius: 10px;
        margin-bottom: 1.5rem;
        font-size: 0.875rem;
      }

      .input-group {
        margin-bottom: 1.25rem;
      }

      .input-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #374151;
        font-size: 0.875rem;
      }

      input {
        width: 100%;
        padding: 0.875rem 1rem;
        font-size: 1rem;
        border: 2px solid #e5e7eb;
        border-radius: 10px;
        outline: none;
        transition:
          border-color 0.2s,
          box-shadow 0.2s;
        box-sizing: border-box;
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

      .error-message {
        display: block;
        margin-top: 0.5rem;
        color: #ef4444;
        font-size: 0.875rem;
      }

      .hint {
        display: block;
        margin-top: 0.375rem;
        color: #9ca3af;
        font-size: 0.75rem;
      }

      .submit-button {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.875rem 1.5rem;
        font-size: 1rem;
        font-weight: 600;
        color: white;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        border-radius: 10px;
        cursor: pointer;
        transition:
          transform 0.2s,
          opacity 0.2s;
        margin-top: 0.5rem;
      }

      .submit-button:hover:not(:disabled) {
        transform: translateY(-1px);
      }

      .submit-button:disabled {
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

      .auth-footer {
        text-align: center;
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid #f3f4f6;
      }

      .auth-footer p {
        margin: 0 0 1rem;
        color: #6b7280;
        font-size: 0.875rem;
      }

      .auth-footer a {
        color: #667eea;
        text-decoration: none;
        font-weight: 500;
      }

      .auth-footer a:hover {
        text-decoration: underline;
      }

      .tracking-link {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: #9ca3af !important;
        font-size: 0.875rem;
      }

      .tracking-link:hover {
        color: #667eea !important;
      }

      @media (max-width: 480px) {
        .auth-card {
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
    `,
  ],
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  registerForm: FormGroup;
  isLoading = signal(false);
  submitted = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor() {
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9\-\+\s]{7,20}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  showFieldError(field: string): boolean {
    const control = this.registerForm.get(field);
    return this.submitted() && !!control?.invalid;
  }

  getFieldError(field: string): string {
    const control = this.registerForm.get(field);
    if (control?.hasError('required')) return 'Este campo es requerido';
    if (control?.hasError('email')) return 'Email invalido';
    if (control?.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Minimo ${minLength} caracteres`;
    }
    if (control?.hasError('pattern')) return 'Formato de telefono invalido';
    return '';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.registerForm.valid) {
      this.isLoading.set(true);

      this.authService.register(this.registerForm.value).subscribe({
        next: (response) => {
          this.successMessage.set(response.message);
          this.isLoading.set(false);
        },
        error: (error: AuthError) => {
          this.errorMessage.set(error.message);
          this.isLoading.set(false);
        },
      });
    }
  }
}
