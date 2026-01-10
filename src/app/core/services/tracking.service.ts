import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { TrackingResponse, TrackingHistoryResponse } from '../../shared/models';

export interface TrackingError {
  status: number;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class TrackingService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getTracking(trackingNumber: string): Observable<TrackingResponse> {
    return this.http
      .get<TrackingResponse>(`${this.apiUrl}/tracking/${trackingNumber}`)
      .pipe(catchError(this.handleError));
  }

  getTrackingHistory(trackingNumber: string): Observable<TrackingHistoryResponse> {
    return this.http
      .get<TrackingHistoryResponse>(`${this.apiUrl}/tracking/${trackingNumber}/history`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error inesperado';

    if (error.status === 404) {
      errorMessage = 'No se encontro un paquete con ese numero de tracking';
    } else if (error.status === 400) {
      errorMessage = error.error?.message || 'Formato de numero de tracking invalido';
    } else if (error.status === 0) {
      errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexion a internet.';
    }

    const trackingError: TrackingError = {
      status: error.status,
      message: errorMessage,
    };

    return throwError(() => trackingError);
  }
}
