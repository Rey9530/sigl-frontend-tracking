export interface TrackingEvent {
  date: string;
  location: string;
  status: string;
  description: string;
}

export interface TrackingHistoryResponse {
  trackingNumber: string;
  events: TrackingEvent[];
}
