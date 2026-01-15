import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthError } from '../../../../shared/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="logo-section">
          <div class="logo">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <h1>Portal de Clientes</h1>
          <p class="subtitle">Accede a tu cuenta para ver tus envios</p>
        </div>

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

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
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
            <label for="password">Contrasena</label>
            <input
              type="password"
              id="password"
              formControlName="password"
              placeholder="********"
              [class.invalid]="showFieldError('password')"
            />
            @if (showFieldError('password')) {
              <span class="error-message">{{ getFieldError('password') }}</span>
            }
          </div>

          <button type="submit" class="submit-button" [disabled]="isLoading()">
            @if (isLoading()) {
              <span class="spinner"></span>
              Iniciando sesion...
            } @else {
              Iniciar sesion
            }
          </button>
        </form>

        <div class="auth-footer">
          <p>No tienes cuenta? <a routerLink="/portal/register">Registrate aqui</a></p>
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
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  loginForm: FormGroup;
  isLoading = signal(false);
  submitted = signal(false);
  errorMessage = signal('');

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  showFieldError(field: string): boolean {
    const control = this.loginForm.get(field);
    return this.submitted() && !!control?.invalid;
  }

  getFieldError(field: string): string {
    const control = this.loginForm.get(field);
    if (control?.hasError('required')) return 'Este campo es requerido';
    if (control?.hasError('email')) return 'Email invalido';
    if (control?.hasError('minlength')) return 'Minimo 8 caracteres';
    return '';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.loginForm.valid) {
      this.isLoading.set(true);

      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/portal/dashboard';
          this.router.navigateByUrl(returnUrl);
        },
        error: (error: AuthError) => {
          this.errorMessage.set(error.message);
          this.isLoading.set(false);
        },
      });
    }
  }
}
