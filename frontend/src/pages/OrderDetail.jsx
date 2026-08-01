import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  Divider,
  Stack,
  Button,
  CircularProgress,
  Alert,
  ButtonBase
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import LocalAtmOutlinedIcon from "@mui/icons-material/LocalAtmOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { OrderAPI, PaymentAPI, InvoiceAPI } from "../api/endpoints";
import { extractError } from "../api/client";
import { formatMoney } from "../utils/money";
import { useSnack } from "../context/SnackbarContext";

const METHODS = [
  { value: "CARD", label: "Card", icon: <CreditCardOutlinedIcon />, sub: "Credit / Debit" },
  { value: "UPI", label: "UPI", icon: <QrCode2OutlinedIcon />, sub: "Instant transfer" },
  { value: "WALLET", label: "Wallet", icon: <AccountBalanceWalletOutlinedIcon />, sub: "Paytm / PhonePe" },
  { value: "COD", label: "Cash", icon: <LocalAtmOutlinedIcon />, sub: "On delivery" }
];

const statusColor = s =>
  ({ PAID: "success", PENDING: "warning", FAILED: "error" }[s] || "default");

const OrderDetail = () => {
  const { id } = useParams();
  const snack = useSnack();
  const [order, setOrder] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState(null);
  const [method, setMethod] = useState("CARD");
  const [paying, setPaying] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const o = await OrderAPI.get(id);
      setOrder(o);
      if (o.payment_status === "PAID") {
        try {
          const inv = await InvoiceAPI.byOrder(id);
          setInvoice(inv);
        } catch {
          /* invoice fetch optional */
        }
      }
    } catch (err) {
      setError(extractError(err));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const pay = async () => {
    setPaying(true);
    try {
      await PaymentAPI.pay({ order_id: id, method });
      snack.success("Payment successful");
      await load();
    } catch (err) {
      snack.error(extractError(err));
    } finally {
      setPaying(false);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!order)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box>
      <Button
        component={RouterLink}
        to="/orders"
        startIcon={<ArrowBackIcon />}
        color="inherit"
        sx={{ mb: 2 }}
      >
        Back to orders
      </Button>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
        spacing={2}
      >
        <Box>
          <Typography variant="h4">
            Order <Box component="span" sx={{ fontFamily: "monospace" }}>#{order.order_id.slice(0, 8)}</Box>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Placed on {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
          </Typography>
        </Box>
        <Chip
          label={order.payment_status}
          color={statusColor(order.payment_status)}
          sx={{ fontWeight: 700, px: 1, height: 32 }}
        />
      </Stack>

      {order.payment_status === "PAID" && (
        <Alert
          severity="success"
          icon={<CheckCircleOutlineIcon />}
          sx={{ mb: 3, borderRadius: 2 }}
          variant="outlined"
        >
          Payment received. Your order is being processed.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Box
              sx={{
                px: 2.5,
                py: 1.75,
                borderBottom: "1px solid",
                borderColor: "divider",
                bgcolor: "action.hover"
              }}
            >
              <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
                Items in this order
              </Typography>
            </Box>
            {(order.items || []).map((it, i) => (
              <Box key={it.order_item_id || i}>
                <Box
                  sx={{
                    p: 2.5,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }} noWrap>
                      {it.product_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Qty {it.quantity} · {formatMoney(it.unit_cent_amount, it.currency)} each
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                    {formatMoney(it.line_cent_amount, it.currency)}
                  </Typography>
                </Box>
                {i < order.items.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>

          {invoice && (
            <Paper variant="outlined" sx={{ p: 3, mt: 3 }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <ReceiptLongOutlinedIcon color="action" />
                <Typography variant="h6">Invoice</Typography>
              </Stack>
              <Stack spacing={0.75}>
                <Typography variant="body2" color="text.secondary">
                  Invoice ID: <Box component="code" sx={{ fontFamily: "monospace" }}>{invoice.invoice_id}</Box>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Issued: {invoice.created_at ? new Date(invoice.created_at).toLocaleString() : "—"}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Total billed:{" "}
                  <strong>
                    {formatMoney(
                      invoice.total_cent_amount ?? order.total_cent_amount,
                      invoice.currency || order.currency
                    )}
                  </strong>
                </Typography>
              </Stack>
            </Paper>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, position: { md: "sticky" }, top: 88, borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom>
              Summary
            </Typography>
            <Stack spacing={1.25}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  Items ({(order.items || []).length})
                </Typography>
                <Typography variant="body2">
                  {formatMoney(order.total_cent_amount, order.currency)}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  Shipping
                </Typography>
                <Typography variant="body2" sx={{ color: "success.main", fontWeight: 600 }}>
                  Free
                </Typography>
              </Box>
              <Divider sx={{ my: 0.5 }} />
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Total
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {formatMoney(order.total_cent_amount, order.currency)}
                </Typography>
              </Box>
            </Stack>

            {order.payment_status === "PENDING" && (
              <>
                <Divider sx={{ my: 2.5 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Payment method
                </Typography>
                <Grid container spacing={1} sx={{ mb: 2 }}>
                  {METHODS.map(m => {
                    const selected = method === m.value;
                    return (
                      <Grid item xs={6} key={m.value}>
                        <ButtonBase
                          onClick={() => setMethod(m.value)}
                          sx={{
                            width: "100%",
                            p: 1.25,
                            border: "1px solid",
                            borderColor: selected ? "text.primary" : "divider",
                            borderRadius: 2,
                            textAlign: "left",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                            gap: 0.25,
                            transition: "all .15s ease",
                            bgcolor: selected ? alpha("#0b0f19", 0.04) : "transparent",
                            "&:hover": { borderColor: "text.primary" }
                          }}
                        >
                          <Box sx={{ color: selected ? "text.primary" : "text.secondary" }}>
                            {m.icon}
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {m.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {m.sub}
                          </Typography>
                        </ButtonBase>
                      </Grid>
                    );
                  })}
                </Grid>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={pay}
                  disabled={paying}
                >
                  {paying
                    ? "Processing..."
                    : `Pay ${formatMoney(order.total_cent_amount, order.currency)}`}
                </Button>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OrderDetail;
