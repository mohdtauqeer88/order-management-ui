import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  OrderCreatePayload,
  OrderResponse,
  OrderStatus,
  OrderStatusChangedEvent,
  OrderUpdatePayload,
  PageResponse
} from "../types";
import * as api from "../services/api";

interface OrdersState {
  orders: OrderResponse[];
  selectedOrder: OrderResponse | null;
  loading: boolean;
  error: string | null;
  page: number;
  size: number;
  totalElements: number;
  statusFilter: OrderStatus | "";
  searchTerm: string;
}

const initialState: OrdersState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
  page: 0,
  size: 10,
  totalElements: 0,
  statusFilter: "",
  searchTerm: ""
};

export const fetchOrders = createAsyncThunk(
  "orders/searchOrders",
  async (params: { page: number; size: number; status?: OrderStatus | "NEW"; search?: string }, thunkAPI) => {
    try {
      const data = await api.getOrders(params);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (payload: OrderCreatePayload, thunkAPI) => {
    try {
      const data = await api.createOrder(payload);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateOrder = createAsyncThunk(
  "orders/updateOrder",
  async ({ id, payload }: { id: string; payload: OrderUpdatePayload }, thunkAPI) => {
    try {
      const data = await api.updateOrder(id, payload);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteOrder = createAsyncThunk(
  "orders/deleteOrder",
  async (id: string, thunkAPI) => {
    try {
      await api.deleteOrder(id);
      return id;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<OrderStatus | "">) {
      state.statusFilter = action.payload;
      state.page = 0;
    },
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
      state.page = 0;
    },
    orderStatusChanged(state, action: PayloadAction<OrderStatusChangedEvent>) {
      const event = action.payload;
      const index = state.orders.findIndex((order) => order.id === event.id);
      if (index !== -1) {
        state.orders[index].orderStatus = event.orderStatus;
      }
      if (state.selectedOrder?.id === event.id) {
        state.selectedOrder.orderStatus = event.orderStatus;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<PageResponse<OrderResponse>>) => {
        state.orders = action.payload.content;
        state.totalElements = action.payload.totalElements;
        state.page = action.payload.number;
        state.size = action.payload.size;
        state.loading = false;
      })
      .addCase(fetchOrders.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<OrderResponse>) => {
        state.orders.unshift(action.payload);
        state.loading = false;
      })
      .addCase(createOrder.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrder.fulfilled, (state, action: PayloadAction<OrderResponse>) => {
        const index = state.orders.findIndex((order) => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.selectedOrder?.id === action.payload.id) {
          state.selectedOrder = action.payload;
        }
        state.loading = false;
      })
      .addCase(updateOrder.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteOrder.fulfilled, (state, action: PayloadAction<string>) => {
        state.orders = state.orders.filter((order) => order.id !== action.payload);
        state.loading = false;
      })
      .addCase(deleteOrder.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setPage, setStatusFilter, setSearchTerm, orderStatusChanged } = ordersSlice.actions;
export default ordersSlice.reducer;