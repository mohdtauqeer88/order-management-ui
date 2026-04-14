export type OrderStatus = "NEW" | "PROCESSING" | "COMPLETED" | "CANCELLED";

export interface OrderResponse {
  id: string;
  orderNumber: string;
  customerId: string;
  orderStatus: OrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderCreatePayload {
  customerId: string;
  totalAmount: number;
  currency: string;
}

export interface OrderUpdatePayload extends OrderCreatePayload {
  orderStatus: OrderStatus;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface OrderStatusChangedEvent {
  id: string;
  orderNumber: string;
  orderStatus: OrderStatus;
}