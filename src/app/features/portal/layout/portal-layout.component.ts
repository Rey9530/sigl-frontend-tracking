import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PortalHeaderComponent } from './portal-header/portal-header.component';

@Component({
  selector: 'app-portal-layout',
  standalone: true,
  imports: [RouterOutlet, PortalHeaderComponent],
  template: `
    <div class="portal-layout">
      <app-portal-header />
      <main class="portal-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      .portal-layout {
        min-height: 100vh;
        background: #f9fafb;
      }

      .portal-content {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem 1rem;
      }

      @media (max-width: 640px) {
        .portal-content {
          padding: 1rem;
        }
      }
    `,
  ],
})
export class PortalLayoutComponent {}
