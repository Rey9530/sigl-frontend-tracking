export type TrackingStatus = 'pending' | 'in_transit' | 'delivered' | 'exception';

export interface Recipient {
  name: string | null;
  city: string | null;
  country: string | null;
}

export interface TrackingResponse {
  trackingNumber: string;
  status: TrackingStatus;
  currentLocation: string;
  estimatedDelivery: string | null;
  carrier: string | null;
  recipient: Recipient;
}
