import React, { useState } from "react";
import { useNavigate, useLocation, Link as RouterLink } from "react-router-dom";
import {
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  Stack,
  InputAdornment,
  IconButton,
  Divider
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { useAuth } from "../context/AuthContext";
import { extractError } from "../api/client";
import { isValidIndianPhone, PHONE_HELPER_TEXT } from "../utils/phone";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [form, setForm] = useState({ phone_number: "", password: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const phoneInvalid = touched && !isValidIndianPhone(form.phone_number);

  const submit = async e => {
    e.preventDefault();
    setTouched(true);
    if (!isValidIndianPhone(form.phone_number)) return;
    setError(null);
    setSubmitting(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        py: { xs: 2, md: 6 }
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 3, sm: 4 },
          width: "100%",
          maxWidth: 440,
          borderRadius: 3,
          boxShadow: "0 12px 40px -20px rgba(11,15,25,.15)"
        }}
      >
        <Stack alignItems="center" sx={{ mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: "secondary.main",
              display: "grid",
              placeItems: "center",
              color: "secondary.contrastText",
              boxShadow: "0 8px 24px rgba(255,106,61,.35)",
              mb: 2
            }}
          >
            <StorefrontIcon />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Sign in with your mobile number to continue
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={submit}>
          <Stack spacing={2.25}>
            <TextField
              label="Mobile number"
              type="tel"
              required
              fullWidth
              autoComplete="tel"
              autoFocus
              value={form.phone_number}
              onChange={e =>
                setForm({
                  ...form,
                  phone_number: e.target.value.replace(/\D/g, "").slice(0, 10)
                })
              }
              onBlur={() => setTouched(true)}
              error={phoneInvalid}
              helperText={phoneInvalid ? PHONE_HELPER_TEXT : "e.g. 98xxxxxxxx"}
              inputProps={{ inputMode: "numeric", maxLength: 10 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      +91
                    </Typography>
                  </InputAdornment>
                )
              }}
            />
            <TextField
              label="Password"
              type={showPwd ? "text" : "password"}
              required
              fullWidth
              autoComplete="current-password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPwd(s => !s)}
                      edge="end"
                      size="small"
                      aria-label={showPwd ? "hide password" : "show password"}
                    >
                      {showPwd ? (
                        <VisibilityOffOutlinedIcon fontSize="small" />
                      ) : (
                        <VisibilityOutlinedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting}
              sx={{ mt: 0.5 }}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">
            or
          </Typography>
        </Divider>

        <Typography variant="body2" sx={{ textAlign: "center" }}>
          New to Shopline?{" "}
          <Link component={RouterLink} to="/signup" sx={{ fontWeight: 600 }}>
            Create an account
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
