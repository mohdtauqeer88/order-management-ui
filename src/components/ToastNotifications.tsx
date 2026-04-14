import { Alert, Snackbar } from "@mui/material";
import { useAppDispatch } from "../store";
import { hideMessage } from "../store/uiSlice";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

const ToastNotifications = () => {
  const dispatch = useAppDispatch();
  const ui = useSelector((state: RootState) => state.ui);

  const handleClose = () => {
    dispatch(hideMessage());
  };

  return (
    <Snackbar open={ui.open} autoHideDuration={5000} onClose={handleClose}>
      <Alert onClose={handleClose} severity={ui.severity} sx={{ width: "100%" }}>
        {ui.message}
      </Alert>
    </Snackbar>
  );
};

export default ToastNotifications;