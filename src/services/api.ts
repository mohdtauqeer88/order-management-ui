import axios from "axios";
import  type{
  OrderCreatePayload,
  OrderResponse,
  OrderUpdatePayload,
  PageResponse,
  OrderStatus
} from "../types";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" }
});

export const getOrders = async (params: {
  page: number;
  size: number;
  status?: OrderStatus;
  search?: string;
}) => {
  const response = await api.get<PageResponse<OrderResponse>>("/orders", { params });
  return response.data;
};

export const getOrder = async (id: string) => {
  const response = await api.get<OrderResponse>(`/orders/${id}`);
  return response.data;
};

export const createOrder = async (payload: OrderCreatePayload) => {
  const response = await api.post<OrderResponse>("/orders", payload);
  return response.data;
};

export const updateOrder = async (id: string, payload: OrderUpdatePayload) => {
  const response = await api.put<OrderResponse>(`/orders/${id}`, payload);
  return response.data;
};

export const deleteOrder = async (id: string) => {
  await api.delete<void>(`/orders/${id}`);
};