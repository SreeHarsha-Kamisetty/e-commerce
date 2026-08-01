import React, { useMemo, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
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
  LinearProgress,
  Divider
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { useAuth } from "../context/AuthContext";
import { extractError } from "../api/client";
import { isValidIndianPhone, PHONE_HELPER_TEXT } from "../utils/phone";

const passwordStrength = pwd => {
  if (!pwd) return { score: 0, label: "" };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong", "Excellent"];
  return { score, label: labels[Math.min(score, labels.length - 1)] };
};

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    phone_number: "",
    password: "",
    customer_name: ""
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const phoneInvalid = touched && !isValidIndianPhone(form.phone_number);
  const strength = useMemo(() => passwordStrength(form.password), [form.password]);
  const strengthColor =
    strength.score <= 1
      ? "error"
      : strength.score <= 2
        ? "warning"
        : "success";

  const submit = async e => {
    e.preventDefault();
    setTouched(true);
    if (!isValidIndianPhone(form.phone_number)) return;
    setError(null);
    setSubmitting(true);
    try {
      await signup(form);
      navigate("/", { replace: true });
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
          maxWidth: 480,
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
            Create your account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Takes less than a minute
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
              label="Full name"
              required
              fullWidth
              autoComplete="name"
              autoFocus
              value={form.customer_name}
              onChange={e => setForm({ ...form, customer_name: e.target.value })}
            />
            <TextField
              label="Mobile number"
              type="tel"
              required
              fullWidth
              autoComplete="tel"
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
            <Box>
              <TextField
                label="Password"
                type={showPwd ? "text" : "password"}
                required
                fullWidth
                autoComplete="new-password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                helperText="At least 6 characters"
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
              {form.password && (
                <Box sx={{ mt: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    color={strengthColor}
                    value={Math.min(100, (strength.score / 5) * 100)}
                    sx={{ height: 6, borderRadius: 4 }}
                  />
                  <Typography
                    variant="caption"
                    color={`${strengthColor}.main`}
                    sx={{ display: "block", mt: 0.5, fontWeight: 600 }}
                  >
                    {strength.label}
                  </Typography>
                </Box>
              )}
            </Box>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting}
              sx={{ mt: 0.5 }}
            >
              {submitting ? "Creating account..." : "Create account"}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">
            or
          </Typography>
        </Divider>

        <Typography variant="body2" sx={{ textAlign: "center" }}>
          Already have an account?{" "}
          <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Signup;
