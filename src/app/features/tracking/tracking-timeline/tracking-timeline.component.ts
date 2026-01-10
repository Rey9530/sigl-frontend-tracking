import { Component, input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TrackingEvent } from '../../../shared/models';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="timeline-container">
      <h3>Historial de Eventos</h3>

      @if (events().length === 0) {
        <p class="no-events">No hay eventos disponibles</p>
      } @else {
        <div class="timeline">
          @for (event of events(); track event.date; let i = $index; let first = $first) {
            <div class="timeline-item" [class.active]="first">
              <div class="timeline-marker">
                <div class="marker-dot" [class]="getStatusClass(event.status)"></div>
                @if (i < events().length - 1) {
                  <div class="marker-line"></div>
                }
              </div>
              <div class="timeline-content">
                <div class="event-header">
                  <span class="event-status" [class]="getStatusClass(event.status)">
                    {{ getStatusLabel(event.status) }}
                  </span>
                  <span class="event-date">{{ event.date | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <p class="event-description">{{ event.description }}</p>
                <p class="event-location">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  {{ event.location }}
                </p>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .timeline-container {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    h3 {
      margin: 0 0 1.5rem;
      font-size: 1.125rem;
      font-weight: 600;
      color: #1f2937;
    }

    .no-events {
      color: #6b7280;
      text-align: center;
      padding: 2rem;
    }

    .timeline {
      display: flex;
      flex-direction: column;
    }

    .timeline-item {
      display: flex;
      gap: 1rem;
      position: relative;
    }

    .timeline-marker {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
    }

    .marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #d1d5db;
      flex-shrink: 0;
      z-index: 1;
    }

    .marker-dot.pending {
      background: #fbbf24;
    }

    .marker-dot.in_transit {
      background: #3b82f6;
    }

    .marker-dot.delivered {
      background: #10b981;
    }

    .marker-dot.exception {
      background: #ef4444;
    }

    .timeline-item.active .marker-dot {
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
    }

    .marker-line {
      width: 2px;
      flex: 1;
      background: #e5e7eb;
      min-height: 50px;
    }

    .timeline-content {
      flex: 1;
      padding-bottom: 1.5rem;
    }

    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      flex-wrap: wrap;
    }

    .event-status {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .event-status.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .event-status.in_transit {
      background: #dbeafe;
      color: #1e40af;
    }

    .event-status.delivered {
      background: #d1fae5;
      color: #065f46;
    }

    .event-status.exception {
      background: #fee2e2;
      color: #991b1b;
    }

    .event-date {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .event-description {
      margin: 0 0 0.5rem;
      color: #374151;
      font-size: 0.95rem;
    }

    .event-location {
      margin: 0;
      color: #9ca3af;
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .event-location svg {
      flex-shrink: 0;
    }

    @media (max-width: 480px) {
      .timeline-container {
        padding: 1rem;
      }

      .event-header {
        flex-direction: column;
      }
    }
  `],
})
export class TrackingTimelineComponent {
  events = input.required<TrackingEvent[]>();

  getStatusClass(status: string): string {
    return status;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      in_transit: 'En Transito',
      delivered: 'Entregado',
      exception: 'Excepcion',
    };
    return labels[status] || status;
  }
}
