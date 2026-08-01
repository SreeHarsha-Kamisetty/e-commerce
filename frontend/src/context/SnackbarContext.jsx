import React, { createContext, useCallback, useContext, useState } from "react";
import { Snackbar, Alert, Slide } from "@mui/material";

const Ctx = createContext(null);

const SlideUp = props => <Slide {...props} direction="up" />;

export const SnackbarProvider = ({ children }) => {
  const [state, setState] = useState({ open: false, message: "", severity: "info" });

  const notify = useCallback((message, severity = "info") => {
    setState({ open: true, message, severity });
  }, []);

  const value = {
    success: m => notify(m, "success"),
    error: m => notify(m, "error"),
    info: m => notify(m, "info"),
    warning: m => notify(m, "warning")
  };

  const close = () => setState(s => ({ ...s, open: false }));

  return (
    <Ctx.Provider value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={3500}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        TransitionComponent={SlideUp}
        sx={{ bottom: { xs: 88, sm: 24 } }}
      >
        <Alert
          severity={state.severity}
          variant="filled"
          onClose={close}
          sx={{
            minWidth: 280,
            borderRadius: 2,
            fontWeight: 500,
            boxShadow: "0 12px 32px -8px rgba(11,15,25,.25)"
          }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </Ctx.Provider>
  );
};

export const useSnack = () => useContext(Ctx);
