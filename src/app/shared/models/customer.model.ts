export type CustomerStatus = 'PENDIENTE_VERIFICACION' | 'ACTIVO' | 'SUSPENDIDO';

export interface CustomerProfile {
  id_cliente: number;
  nombre: string;
  email: string;
  telefono: string;
  estado: CustomerStatus;
  ultimo_acceso: string | null;
  creado_en: string;
}
