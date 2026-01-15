export interface PaginationMeta {
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PackageFilters {
  estado?: string;
  pagina?: number;
  limite?: number;
}
