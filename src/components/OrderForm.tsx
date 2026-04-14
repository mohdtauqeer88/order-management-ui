import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Grid
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import type { OrderResponse, OrderStatus, OrderCreatePayload, OrderUpdatePayload } from "../types";

interface OrderFormProps {
  open: boolean;
  initialOrder?: OrderResponse | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: OrderCreatePayload | OrderUpdatePayload) => void;
}

const currencyOptions = ["USD", "EUR", "GBP"];
const statusOptions: OrderStatus[] = ["NEW", "PROCESSING", "COMPLETED", "CANCELLED"];

const OrderForm = ({ open, initialOrder, saving, onClose, onSubmit }: OrderFormProps) => {
  const [customerId, setCustomerId] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("NEW");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialOrder) {
      setCustomerId(initialOrder.customerId);
      setTotalAmount(String(initialOrder.totalAmount));
      setCurrency(initialOrder.currency);
      setOrderStatus(initialOrder.orderStatus);
    } else {
      setCustomerId("");
      setTotalAmount("");
      setCurrency("USD");
      setOrderStatus("NEW");
    }

    setErrors({});
  }, [initialOrder, open]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!customerId.trim()) nextErrors.customerId = "Customer ID is required";
    const amount = Number(totalAmount);
    if (!totalAmount.trim() || Number.isNaN(amount) || amount <= 0) {
      nextErrors.totalAmount = "Total amount must be greater than zero";
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      nextErrors.currency = "Currency must be a 3-letter ISO code";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    const payload: OrderCreatePayload | OrderUpdatePayload = {
      customerId: customerId.trim(),
      totalAmount: Number(totalAmount),
      currency: currency.trim().toUpperCase()
    };

    if (initialOrder) {
      (payload as OrderUpdatePayload).orderStatus = orderStatus;
    }

    onSubmit(payload);
  };

  const handleStatusChange = (event: SelectChangeEvent) => {
    setOrderStatus(event.target.value as OrderStatus);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialOrder ? "Edit Order" : "Create Order"}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          <Grid item xs={12}>
            <TextField
              label="Customer ID"
              value={customerId}
              onChange={(event) => setCustomerId(event.target.value)}
              fullWidth
              error={Boolean(errors.customerId)}
              helperText={errors.customerId}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Total Amount"
              value={totalAmount}
              type="number"
              onChange={(event) => setTotalAmount(event.target.value)}
              fullWidth
              error={Boolean(errors.totalAmount)}
              helperText={errors.totalAmount}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={Boolean(errors.currency)}>
              <InputLabel>Currency</InputLabel>
              <Select
                label="Currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
              >
                {currencyOptions.map((code) => (
                  <MenuItem key={code} value={code}>
                    {code}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {initialOrder && (
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select label="Status" value={orderStatus} onChange={handleStatusChange}>
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={handleSave} variant="contained" disabled={saving}>
          {saving ? "Saving..." : initialOrder ? "Update Order" : "Create Order"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderForm;