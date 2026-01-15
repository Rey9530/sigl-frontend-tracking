import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="profile-page">
      <h1>Mi Perfil</h1>

      <div class="profile-card">
        <div class="avatar-section">
          <div class="avatar">
            {{ userInitial() }}
          </div>
          <div class="user-name">{{ userName() }}</div>
          <div class="user-status" [class]="statusClass()">
            {{ statusLabel() }}
          </div>
        </div>

        <div class="info-section">
          <div class="info-group">
            <label>Nombre completo</label>
            <p>{{ userName() }}</p>
          </div>

          <div class="info-group">
            <label>Correo electronico</label>
            <p>{{ userEmail() }}</p>
          </div>

          <div class="info-group">
            <label>Telefono</label>
            <p>{{ userPhone() }}</p>
          </div>

          <div class="info-group">
            <label>Miembro desde</label>
            <p>{{ memberSince() }}</p>
          </div>

          @if (lastAccess()) {
            <div class="info-group">
              <label>Ultimo acceso</label>
              <p>{{ lastAccess() }}</p>
            </div>
          }
        </div>
      </div>

      <div class="help-section">
        <div class="help-card">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <div>
            <h3>Necesitas ayuda?</h3>
            <p>
              Si tienes preguntas sobre tus envios o necesitas actualizar tu informacion,
              contacta a nuestro equipo de soporte.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .profile-page {
        max-width: 600px;
      }

      h1 {
        margin: 0 0 1.5rem;
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
      }

      .profile-card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        overflow: hidden;
      }

      .avatar-section {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 2rem;
        text-align: center;
      }

      .avatar {
        width: 80px;
        height: 80px;
        background: rgba(255, 255, 255, 0.2);
        border: 3px solid rgba(255, 255, 255, 0.5);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1rem;
        color: white;
        font-size: 2rem;
        font-weight: 700;
      }

      .user-name {
        color: white;
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
      }

      .user-status {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .user-status.activo {
        background: rgba(34, 197, 94, 0.2);
        color: #dcfce7;
      }

      .user-status.pendiente {
        background: rgba(251, 191, 36, 0.2);
        color: #fef3c7;
      }

      .user-status.suspendido {
        background: rgba(239, 68, 68, 0.2);
        color: #fee2e2;
      }

      .info-section {
        padding: 1.5rem;
      }

      .info-group {
        padding: 1rem 0;
        border-bottom: 1px solid #f3f4f6;
      }

      .info-group:last-child {
        border-bottom: none;
      }

      .info-group label {
        display: block;
        font-size: 0.75rem;
        font-weight: 500;
        color: #9ca3af;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.375rem;
      }

      .info-group p {
        margin: 0;
        font-size: 1rem;
        color: #1f2937;
      }

      .help-section {
        margin-top: 1.5rem;
      }

      .help-card {
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        border-radius: 12px;
        padding: 1.25rem;
        display: flex;
        gap: 1rem;
        align-items: flex-start;
      }

      .help-card svg {
        flex-shrink: 0;
        color: #0284c7;
      }

      .help-card h3 {
        margin: 0 0 0.25rem;
        font-size: 0.95rem;
        font-weight: 600;
        color: #0c4a6e;
      }

      .help-card p {
        margin: 0;
        font-size: 0.875rem;
        color: #0369a1;
        line-height: 1.5;
      }
    `,
  ],
})
export class ProfileComponent {
  private readonly authService = inject(AuthService);

  userName = computed(() => {
    return this.authService.currentUser()?.nombre || 'Usuario';
  });

  userInitial = computed(() => {
    return this.userName().charAt(0).toUpperCase();
  });

  userEmail = computed(() => {
    return this.authService.currentUser()?.email || '-';
  });

  userPhone = computed(() => {
    return this.authService.currentUser()?.telefono || '-';
  });

  statusClass = computed(() => {
    const estado = this.authService.currentUser()?.estado;
    if (estado === 'ACTIVO') return 'activo';
    if (estado === 'PENDIENTE_VERIFICACION') return 'pendiente';
    return 'suspendido';
  });

  statusLabel = computed(() => {
    const estado = this.authService.currentUser()?.estado;
    const labels: Record<string, string> = {
      ACTIVO: 'Cuenta activa',
      PENDIENTE_VERIFICACION: 'Pendiente de verificacion',
      SUSPENDIDO: 'Cuenta suspendida',
    };
    return labels[estado || ''] || 'Desconocido';
  });

  memberSince = computed(() => {
    const creado = this.authService.currentUser()?.creado_en;
    if (!creado) return '-';
    return new Date(creado).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  });

  lastAccess = computed(() => {
    const ultimo = this.authService.currentUser()?.ultimo_acceso;
    if (!ultimo) return null;
    return new Date(ultimo).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  });
}
