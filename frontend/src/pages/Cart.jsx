import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  IconButton,
  Divider,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Tooltip
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSnack } from "../context/SnackbarContext";
import { formatMoney } from "../utils/money";
import { OrderAPI } from "../api/endpoints";
import { extractError } from "../api/client";

const Cart = () => {
  const { cart, loading, remove, clear, refresh } = useCart();
  const navigate = useNavigate();
  const snack = useSnack();
  const [placing, setPlacing] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  if (loading && !cart) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const items = cart?.items || [];
  const totals = cart?.totals || { cent_amount: 0, currency: "USD", item_count: 0 };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const order = await OrderAPI.place();
      await refresh();
      snack.success("Order placed");
      navigate(`/orders/${order.order_id}`);
    } catch (err) {
      snack.error(extractError(err));
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Box
          sx={{
            display: "inline-flex",
            p: 3,
            mb: 2,
            borderRadius: "50%",
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider"
          }}
        >
          <ShoppingBagOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
        </Box>
        <Typography variant="h5" gutterBottom>
          Your cart is empty
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 360, mx: "auto" }}>
          Looks like you haven't added anything yet. Browse our catalog and find something you love.
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
          size="large"
          startIcon={<ShoppingBagOutlinedIcon />}
        >
          Start shopping
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 3, flexWrap: "wrap", gap: 1 }}
      >
        <Box>
          <Typography variant="h4">Your cart</Typography>
          <Typography variant="body2" color="text.secondary">
            {totals.item_count} item{totals.item_count === 1 ? "" : "s"} · {formatMoney(totals.cent_amount, totals.currency)}
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            {items.map((it, idx) => {
              const removing = removingId === it.product_id;
              return (
                <Box key={it.cart_item_id}>
                  <Box
                    sx={{
                      p: { xs: 2, sm: 2.5 },
                      display: "flex",
                      alignItems: { xs: "flex-start", sm: "center" },
                      gap: 2,
                      transition: "background-color .2s ease, opacity .2s ease",
                      opacity: removing ? 0.5 : 1,
                      "&:hover": { bgcolor: "action.hover" }
                    }}
                  >
                    <Box
                      sx={{
                        width: { xs: 64, sm: 80 },
                        height: { xs: 64, sm: 80 },
                        bgcolor: "#f3f4f6",
                        borderRadius: 2,
                        flexShrink: 0,
                        backgroundImage: `url(https://placehold.co/200x200/f3f4f6/0b0f19?text=${encodeURIComponent(
                          it.product_id.slice(0, 4)
                        )})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center"
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        component={RouterLink}
                        to={`/product/${it.product_id}`}
                        sx={{
                          fontWeight: 600,
                          color: "text.primary",
                          textDecoration: "none",
                          display: "block",
                          mb: 0.25,
                          "&:hover": { color: "secondary.main" }
                        }}
                      >
                        Product {it.product_id.slice(0, 8)}
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        sx={{ flexWrap: "wrap", gap: 0.5 }}
                      >
                        <Chip
                          label={`Qty ${it.quantity}`}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {formatMoney(it.unit_cent_amount, it.currency)} each
                        </Typography>
                      </Stack>
                    </Box>
                    <Box
                      sx={{
                        textAlign: "right",
                        minWidth: { xs: 80, sm: 120 },
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: 0.5
                      }}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: { xs: 14, sm: 16 } }}>
                        {formatMoney(it.line_cent_amount, it.currency)}
                      </Typography>
                      <Tooltip title="Remove" arrow>
                        <IconButton
                          size="small"
                          disabled={removing}
                          onClick={async () => {
                            setRemovingId(it.product_id);
                            try {
                              await remove(it.product_id);
                              snack.info("Removed from cart");
                            } catch (err) {
                              snack.error(extractError(err));
                            } finally {
                              setRemovingId(null);
                            }
                          }}
                          sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}
                        >
                          {removing ? <CircularProgress size={16} /> : <DeleteOutlineIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                  {idx < items.length - 1 && <Divider />}
                </Box>
              );
            })}
          </Paper>

          <Box
            sx={{
              mt: 2,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 1
            }}
          >
            <Button
              component={RouterLink}
              to="/"
              startIcon={<ArrowBackIcon />}
              color="inherit"
            >
              Continue shopping
            </Button>
            <Button
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={async () => {
                if (!window.confirm("Clear all items from your cart?")) return;
                try {
                  await clear();
                  snack.info("Cart cleared");
                } catch (err) {
                  snack.error(extractError(err));
                }
              }}
            >
              Clear cart
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              position: { md: "sticky" },
              top: 88,
              borderRadius: 3
            }}
          >
            <Typography variant="h6" sx={{ mb: 2 }}>
              Order summary
            </Typography>
            <Stack spacing={1.4}>
              <Row
                label={`Subtotal (${totals.item_count} item${totals.item_count === 1 ? "" : "s"})`}
                value={formatMoney(totals.cent_amount, totals.currency)}
              />
              <Row
                label={
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <LocalShippingOutlinedIcon fontSize="small" sx={{ color: "success.main" }} />
                    <span>Shipping</span>
                  </Stack>
                }
                value={
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "success.main" }}>
                    Free
                  </Typography>
                }
              />
              <Row
                label="Estimated taxes"
                value="Calculated at payment"
                muted
              />
              <Divider sx={{ my: 1 }} />
              <Row
                label="Total"
                value={formatMoney(totals.cent_amount, totals.currency)}
                strong
              />
            </Stack>
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<LockOutlinedIcon />}
              sx={{ mt: 3 }}
              onClick={placeOrder}
              disabled={placing}
            >
              {placing ? "Placing order..." : "Secure checkout"}
            </Button>
            <Alert
              severity="info"
              variant="outlined"
              icon={<LockOutlinedIcon fontSize="small" />}
              sx={{ mt: 2, fontSize: 12 }}
            >
              Payment is collected on the next screen.
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

const Row = ({ label, value, strong, muted }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Typography
      variant={strong ? "subtitle1" : "body2"}
      color={muted ? "text.secondary" : "text.primary"}
      sx={{ fontWeight: strong ? 700 : 400 }}
      component="div"
    >
      {label}
    </Typography>
    {typeof value === "string" || typeof value === "number" ? (
      <Typography
        variant={strong ? "subtitle1" : "body2"}
        sx={{ fontWeight: strong ? 800 : 600, fontSize: strong ? 18 : undefined }}
      >
        {value}
      </Typography>
    ) : (
      value
    )}
  </Box>
);

export default Cart;
