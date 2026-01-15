import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-portal-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="portal-header">
      <div class="header-content">
        <div class="brand">
          <a routerLink="/portal/dashboard" class="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <span>SIGL</span>
          </a>
        </div>

        <nav class="nav-links">
          <a routerLink="/portal/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="9"></rect>
              <rect x="14" y="3" width="7" height="5"></rect>
              <rect x="14" y="12" width="7" height="9"></rect>
              <rect x="3" y="16" width="7" height="5"></rect>
            </svg>
            <span>Dashboard</span>
          </a>
          <a routerLink="/portal/packages" routerLinkActive="active">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
            <span>Mis Paquetes</span>
          </a>
          <a routerLink="/tracking" class="tracking-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <span>Rastrear</span>
          </a>
        </nav>

        <div class="user-section">
          <a routerLink="/portal/profile" routerLinkActive="active" class="user-info">
            <div class="avatar">
              {{ userInitial() }}
            </div>
            <span class="user-name">{{ userName() }}</span>
          </a>
          <button class="logout-button" (click)="logout()" title="Cerrar sesion">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>

        <button class="mobile-menu-button" (click)="toggleMobileMenu()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      @if (mobileMenuOpen) {
        <nav class="mobile-nav">
          <a routerLink="/portal/dashboard" routerLinkActive="active" (click)="closeMobileMenu()">Dashboard</a>
          <a routerLink="/portal/packages" routerLinkActive="active" (click)="closeMobileMenu()">Mis Paquetes</a>
          <a routerLink="/portal/profile" routerLinkActive="active" (click)="closeMobileMenu()">Mi Perfil</a>
          <a routerLink="/tracking" (click)="closeMobileMenu()">Rastrear Paquete</a>
          <button class="mobile-logout" (click)="logout()">Cerrar sesion</button>
        </nav>
      }
    </header>
  `,
  styles: [
    `
      .portal-header {
        background: white;
        border-bottom: 1px solid #e5e7eb;
        position: sticky;
        top: 0;
        z-index: 100;
      }

      .header-content {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 1rem;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 2rem;
      }

      .brand .logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
        color: #1f2937;
        font-weight: 700;
        font-size: 1.25rem;
      }

      .brand .logo svg {
        color: #667eea;
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .nav-links a {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        text-decoration: none;
        color: #6b7280;
        font-size: 0.875rem;
        font-weight: 500;
        border-radius: 8px;
        transition:
          background 0.2s,
          color 0.2s;
      }

      .nav-links a:hover {
        background: #f3f4f6;
        color: #374151;
      }

      .nav-links a.active {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }

      .nav-links .tracking-link {
        background: #f0fdf4;
        color: #16a34a;
      }

      .nav-links .tracking-link:hover {
        background: #dcfce7;
      }

      .user-section {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .user-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-decoration: none;
        padding: 0.375rem 0.75rem;
        border-radius: 8px;
        transition: background 0.2s;
      }

      .user-info:hover {
        background: #f3f4f6;
      }

      .user-info.active {
        background: #f3f4f6;
      }

      .avatar {
        width: 36px;
        height: 36px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        font-size: 0.875rem;
      }

      .user-name {
        color: #374151;
        font-weight: 500;
        font-size: 0.875rem;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .logout-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        background: none;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        color: #6b7280;
        cursor: pointer;
        transition:
          background 0.2s,
          color 0.2s,
          border-color 0.2s;
      }

      .logout-button:hover {
        background: #fef2f2;
        color: #dc2626;
        border-color: #fecaca;
      }

      .mobile-menu-button {
        display: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        background: none;
        border: none;
        color: #374151;
        cursor: pointer;
      }

      .mobile-nav {
        display: none;
        flex-direction: column;
        padding: 1rem;
        border-top: 1px solid #e5e7eb;
        background: white;
      }

      .mobile-nav a,
      .mobile-nav button {
        padding: 0.75rem 1rem;
        text-decoration: none;
        color: #374151;
        font-size: 0.95rem;
        border-radius: 8px;
        transition: background 0.2s;
        text-align: left;
        background: none;
        border: none;
        cursor: pointer;
        width: 100%;
      }

      .mobile-nav a:hover,
      .mobile-nav button:hover {
        background: #f3f4f6;
      }

      .mobile-nav a.active {
        background: #f3f4f6;
        color: #667eea;
        font-weight: 500;
      }

      .mobile-logout {
        color: #dc2626 !important;
        margin-top: 0.5rem;
        border-top: 1px solid #e5e7eb !important;
        padding-top: 1rem !important;
      }

      @media (max-width: 768px) {
        .nav-links,
        .user-section {
          display: none;
        }

        .mobile-menu-button {
          display: flex;
        }

        .mobile-nav {
          display: flex;
        }
      }
    `,
  ],
})
export class PortalHeaderComponent {
  private readonly authService = inject(AuthService);

  mobileMenuOpen = false;

  userName = computed(() => {
    const user = this.authService.currentUser();
    return user?.nombre || 'Usuario';
  });

  userInitial = computed(() => {
    const name = this.userName();
    return name.charAt(0).toUpperCase();
  });

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  logout(): void {
    this.authService.logout();
  }
}
