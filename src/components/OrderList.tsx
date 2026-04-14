import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Pagination,
  Stack
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import { type RootState, useAppDispatch } from "../store";
import {
  fetchOrders,
  createOrder,
  deleteOrder,
  setPage,
  setStatusFilter,
  updateOrder
} from "../store/ordersSlice";
import { showMessage } from "../store/uiSlice";
import OrderForm from "./OrderForm";
import ConfirmationDialog from "./ConfirmationDialog";
import type { OrderResponse, OrderStatus } from "../types";
import { useEffect } from "react"; // Make sure this is imported

const statusOptions: (OrderStatus | "")[] = ["", "NEW", "PROCESSING", "COMPLETED", "CANCELLED"];

// ...inside your OrderList component, after your state/selector declarations:


const OrderList = () => {
  const dispatch = useAppDispatch();
  const { orders, loading, page, size, totalElements, statusFilter} = useSelector(
    (state: RootState) => state.orders
  );
  const [formOpen, setFormOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<OrderResponse | null>(null);
  const [saving, setSaving] = useState(false);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalElements / size)), [size, totalElements]);

  useEffect(() => {
  dispatch(
    fetchOrders({
      page,
      size,
      status: statusFilter === "" ? undefined : statusFilter,      
    })
  );
}, [dispatch, page, size, statusFilter]);

  const openCreateForm = () => {
    setSelectedOrder(null);
    setFormOpen(true);
  };

  const openEditForm = (order: OrderResponse) => {
    setSelectedOrder(order);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setSelectedOrder(null);
  };

  const handleSubmit = async (payload: any) => {
    setSaving(true);

    try {
      if (selectedOrder) {
        await dispatch(updateOrder({ id: selectedOrder.id, payload })).unwrap();
        dispatch(showMessage({ message: "Order updated successfully", severity: "success" }));
      } else {
        await dispatch(createOrder(payload)).unwrap();
        dispatch(showMessage({ message: "Order created successfully", severity: "success" }));
      }
      setFormOpen(false);
      refreshOrders();
    } catch (error: any) {
      dispatch(showMessage({ message: error || "Unable to save order", severity: "error" }));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (order: OrderResponse) => {
    setOrderToDelete(order);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!orderToDelete) return;
    try {
      await dispatch(deleteOrder(orderToDelete.id)).unwrap();
      dispatch(showMessage({ message: "Order cancelled successfully", severity: "success" }));
      refreshOrders();
    } catch (error: any) {
      dispatch(showMessage({ message: error || "Unable to cancel order", severity: "error" }));
    } finally {
      setDeleteOpen(false);
      setOrderToDelete(null);
    }
  };

  const renderStatusChip = (status: OrderStatus) => {
    const colorMap: Record<OrderStatus, "default" | "primary" | "success" | "warning" | "error"> = {
      NEW: "default",
      PROCESSING: "warning",
      COMPLETED: "success",
      CANCELLED: "error"
    };
    return <Chip label={status} color={colorMap[status]} />;
  };
const refreshOrders = () => {
  dispatch(
    fetchOrders({
      page,
      size,
      status: statusFilter === "" ? undefined : statusFilter,      
    })
  );
};

const [searchInput, setSearchInput] = useState("");
const [searchResult, setSearchResult] = useState<OrderResponse[] | null>(null);
const [searchError, setSearchError] = useState<string | null>(null);

const handleSearch = async () => {
  if (searchInput.trim() === "") {
    // Fetch all orders
    setSearchResult(null);
    setSearchError(null);
    dispatch(fetchOrders({ page, size, status: statusFilter === "" ? undefined : statusFilter }));
    return;
  }

  // If input looks like an order ID (e.g., all digits or matches your ID pattern)
  // Adjust this check as per your order ID format
  //if (/^\d+$/.test(searchInput.trim())) {
    try {
      const response = await fetch(`http://localhost:8080/api/orders/${searchInput.trim()}`);
      if (response.ok) {
        const order = await response.json();
        setSearchResult([order]);
        setSearchError(null);
        // Show only this order in the table
        // You may want to set a local state for "orders" here, or dispatch a Redux action
        // Example (if using local state):
        // setOrders([order]);
        // If using Redux, you may want to add a new action to set a single order
      } else {
        // Handle not found
        setSearchResult([]);
        setSearchError("Order not found");
      }
    } catch (err) {
      // Handle error
      setSearchResult([]);
      setSearchError("Order not found");
    }
 // } else {
    // Fallback to general search
 //   dispatch(fetchOrders({ page, size, status: statusFilter === "" ? undefined : statusFilter, search: searchInput }));
 // }
};
  return (
    <Box>
<Stack sx={{ justifyContent: "space-between", mb: 3 }} direction={{ xs: "column", sm: "row" }} spacing={2}>        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Search by order number"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onBlur={handleSearch}
            onKeyDown={(event) => {
            if (event.key === "Enter") {
                handleSearch();
              }
            }}    
            size="small"
          />

          <Select
            value={statusFilter}
            onChange={(event) => dispatch(setStatusFilter(event.target.value as OrderStatus | ""))}
            displayEmpty
            size="small"
          >
            <MenuItem value="">All Status</MenuItem>
            {statusOptions
              .filter((status) => status !== "")
              .map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
          </Select>
        </Stack>

        <Button variant="contained" onClick={openCreateForm}>
          Create Order
        </Button>
      </Stack>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order Number</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Created Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(searchResult !== null ? searchResult : orders).map((order) => (
                <TableRow key={order.id}>
                  <TableCell>{order.orderNumber}</TableCell>
                  <TableCell>{order.customerId}</TableCell>
                  <TableCell>{renderStatusChip(order.orderStatus)}</TableCell>
                  <TableCell>{order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>{order.currency}</TableCell>
                  <TableCell>{new Date(order.createdAt).toLocaleString()}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => openEditForm(order)} size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => confirmDelete(order)} color="error" size="small">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {!loading && (searchResult !== null ? searchResult.length === 0 : orders.length === 0) && orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography align="center" sx={{ py: 4 }}>
                       {searchError || "No orders found"}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Stack sx={{ alignItems: "center", mt: 3 }}>
        <Pagination
          count={totalPages}
          page={page + 1}
          onChange={(_, value) => dispatch(setPage(value - 1))}
          color="primary"
        />
      </Stack>

      <OrderForm
        open={formOpen}
        initialOrder={selectedOrder}
        saving={saving}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
      />

      <ConfirmationDialog
        open={deleteOpen}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${orderToDelete?.orderNumber}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
};

export default OrderList;
