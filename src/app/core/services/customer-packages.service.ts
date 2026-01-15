import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  CustomerPackage,
  CustomerPackageDetail,
  PaginatedResponse,
  PackageFilters,
  AsociarPaqueteResponse,
} from '../../shared/models';

export interface PackageError {
  status: number;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class CustomerPackagesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/portal/packages`;

  getPackages(filters: PackageFilters = {}): Observable<PaginatedResponse<CustomerPackage>> {
    let params = new HttpParams();

    if (filters.estado) {
      params = params.set('estado', filters.estado);
    }
    if (filters.pagina) {
      params = params.set('pagina', filters.pagina.toString());
    }
    if (filters.limite) {
      params = params.set('limite', filters.limite.toString());
    }

    return this.http
      .get<PaginatedResponse<CustomerPackage>>(this.apiUrl, { params })
      .pipe(catchError((error) => this.handleError(error)));
  }

  getPackageDetail(id: number): Observable<CustomerPackageDetail> {
    return this.http
      .get<CustomerPackageDetail>(`${this.apiUrl}/${id}`)
      .pipe(catchError((error) => this.handleError(error)));
  }

  asociarPaquete(codigoRastreo: string): Observable<AsociarPaqueteResponse> {
    return this.http
      .post<AsociarPaqueteResponse>(`${this.apiUrl}/asociar`, {
        codigo_rastreo: codigoRastreo,
      })
      .pipe(catchError((error) => this.handleAsociarError(error)));
  }

  private handleAsociarError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error inesperado';

    if (error.status === 404) {
      errorMessage = 'No se encontro un paquete con ese codigo de rastreo';
    } else if (error.status === 409) {
      errorMessage = 'Este paquete ya esta asociado a otra cuenta';
    } else if (error.status === 400) {
      errorMessage = error.error?.message || 'Codigo de rastreo invalido';
    } else if (error.status === 401) {
      errorMessage = 'Sesion expirada. Inicia sesion nuevamente.';
    } else if (error.status === 0) {
      errorMessage = 'No se pudo conectar con el servidor';
    }

    const packageError: PackageError = {
      status: error.status,
      message: errorMessage,
    };

    return throwError(() => packageError);
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error inesperado';

    if (error.status === 404) {
      errorMessage = 'Paquete no encontrado';
    } else if (error.status === 403) {
      errorMessage = 'No tienes acceso a este paquete';
    } else if (error.status === 401) {
      errorMessage = 'Sesion expirada. Inicia sesion nuevamente.';
    } else if (error.status === 0) {
      errorMessage = 'No se pudo conectar con el servidor';
    }

    const packageError: PackageError = {
      status: error.status,
      message: errorMessage,
    };

    return throwError(() => packageError);
  }
}
