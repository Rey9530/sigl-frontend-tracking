export interface PackagePoint {
  nombre: string;
  ciudad: string | null;
}

export interface PackageHistoryEvent {
  fecha: string;
  estado: string;
  descripcion: string | null;
}

export interface CustomerPackage {
  id_paquete: number;
  codigo_rastreo: string;
  estado_actual: string;
  destinatario_nombre: string;
  destinatario_telefono: string;
  descripcion: string | null;
  creado_en: string;
  punto_origen: PackagePoint;
  punto_destino: PackagePoint;
}

export interface CustomerPackageDetail extends CustomerPackage {
  historial: PackageHistoryEvent[];
}

export interface AsociarPaqueteResponse {
  message: string;
  paquete: CustomerPackage;
}
