import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "info" | "warning";
}

const initialState: SnackbarState = {
  open: false,
  message: "",
  severity: "info"
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showMessage(state, action: PayloadAction<Omit<SnackbarState, "open">>) {
      state.open = true;
      state.message = action.payload.message;
      state.severity = action.payload.severity;
    },
    hideMessage(state) {
      state.open = false;
      state.message = "";
    }
  }
});

export const { showMessage, hideMessage } = uiSlice.actions;
export default uiSlice.reducer;