import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  IconButton,
  Tooltip,
  useMediaQuery
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { OrderAPI } from "../api/endpoints";
import { extractError } from "../api/client";
import { formatMoney } from "../utils/money";

const statusColor = s =>
  ({ PAID: "success", PENDING: "warning", FAILED: "error" }[s] || "default");

const Orders = () => {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));

  useEffect(() => {
    let alive = true;
    OrderAPI.list({ limit: 50, offset: 0 })
      .then(d => alive && setOrders(d.items || []))
      .catch(err => alive && setError(extractError(err)));
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!orders) return [];
    if (statusFilter === "ALL") return orders;
    return orders.filter(o => o.payment_status === statusFilter);
  }, [orders, statusFilter]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!orders)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );

  if (orders.length === 0) {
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
          <ReceiptLongOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
        </Box>
        <Typography variant="h5" gutterBottom>
          No orders yet
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Your past orders will show up here.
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
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">My orders</Typography>
          <Typography variant="body2" color="text.secondary">
            {filtered.length} order{filtered.length === 1 ? "" : "s"}
            {statusFilter !== "ALL" ? ` · ${statusFilter.toLowerCase()}` : ""}
          </Typography>
        </Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={statusFilter}
          onChange={(_, v) => v && setStatusFilter(v)}
          sx={{
            "& .MuiToggleButton-root": {
              textTransform: "none",
              px: 2,
              fontWeight: 600,
              borderColor: "divider"
            }
          }}
        >
          <ToggleButton value="ALL">All</ToggleButton>
          <ToggleButton value="PAID">Paid</ToggleButton>
          <ToggleButton value="PENDING">Pending</ToggleButton>
          <ToggleButton value="FAILED">Failed</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {filtered.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 6, textAlign: "center" }}>
          <Typography color="text.secondary">No orders match this filter.</Typography>
        </Paper>
      ) : isMobile ? (
        <Stack spacing={1.5}>
          {filtered.map(o => (
            <Paper
              key={o.order_id}
              variant="outlined"
              component={RouterLink}
              to={`/orders/${o.order_id}`}
              sx={{
                p: 2,
                display: "block",
                textDecoration: "none",
                color: "inherit",
                transition: "border-color .2s ease, transform .15s ease",
                "&:hover": { borderColor: "text.primary", transform: "translateY(-1px)" }
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1 }}
              >
                <Typography sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  #{o.order_id.slice(0, 8)}
                </Typography>
                <Chip
                  label={o.payment_status}
                  size="small"
                  color={statusColor(o.payment_status)}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary" display="block">
                {new Date(o.created_at).toLocaleString()}
              </Typography>
              <Typography variant="h6" sx={{ mt: 1, fontWeight: 700 }}>
                {formatMoney(o.total_cent_amount, o.currency)}
              </Typography>
            </Paper>
          ))}
        </Stack>
      ) : (
        <Paper variant="outlined" sx={{ overflow: "hidden" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(o => (
                <TableRow
                  key={o.order_id}
                  hover
                  sx={{ "& td": { borderColor: "divider" } }}
                >
                  <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                    #{o.order_id.slice(0, 8)}
                  </TableCell>
                  <TableCell>{new Date(o.created_at).toLocaleString()}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>
                    {formatMoney(o.total_cent_amount, o.currency)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={o.payment_status}
                      size="small"
                      color={statusColor(o.payment_status)}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View order" arrow>
                      <IconButton
                        component={RouterLink}
                        to={`/orders/${o.order_id}`}
                        size="small"
                      >
                        <ArrowForwardIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
};

export default Orders;
