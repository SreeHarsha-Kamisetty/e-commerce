import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Grid,
  Typography,
  Button,
  Chip,
  Divider,
  Skeleton,
  Alert,
  Stack,
  Breadcrumbs,
  Link,
  IconButton,
  Paper,
  Tooltip
} from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import { ProductAPI } from "../api/endpoints";
import { extractError } from "../api/client";
import { formatMoney } from "../utils/money";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSnack } from "../context/SnackbarContext";

const placeholderImg = name =>
  `https://placehold.co/900x900/f3f4f6/0b0f19?text=${encodeURIComponent(name || "Product")}`;

const QtyStepper = ({ value, onChange, min = 1, max = 99 }) => (
  <Box
    sx={{
      display: "inline-flex",
      alignItems: "center",
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 2,
      overflow: "hidden",
      bgcolor: "background.paper"
    }}
  >
    <IconButton
      size="small"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      aria-label="decrease quantity"
      sx={{ borderRadius: 0, width: 38, height: 38 }}
    >
      <RemoveIcon fontSize="small" />
    </IconButton>
    <Box
      sx={{
        minWidth: 40,
        textAlign: "center",
        fontWeight: 700,
        fontSize: 14,
        userSelect: "none"
      }}
    >
      {value}
    </Box>
    <IconButton
      size="small"
      onClick={() => onChange(Math.min(max, value + 1))}
      disabled={value >= max}
      aria-label="increase quantity"
      sx={{ borderRadius: 0, width: 38, height: 38 }}
    >
      <AddIcon fontSize="small" />
    </IconButton>
  </Box>
);

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const { add } = useCart();
  const { token } = useAuth();
  const snack = useSnack();
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setImgError(false);
    setQty(1);
    ProductAPI.get(id)
      .then(p => alive && setProduct(p))
      .catch(err => alive && setError(extractError(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const onAdd = async () => {
    if (!token) {
      navigate("/login", { state: { from: `/product/${id}` } });
      return;
    }
    setAdding(true);
    try {
      await add(product.product_id, qty, product.price?.currency || "USD");
      snack.success(`Added ${qty} × ${product.name} to cart`);
    } catch (err) {
      snack.error(extractError(err));
    } finally {
      setAdding(false);
    }
  };

  const onShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product?.name, url });
      } catch {
        /* user cancelled */
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        snack.info("Link copied");
      } catch {
        snack.error("Could not copy link");
      }
    }
  };

  if (loading) {
    return (
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Skeleton variant="rectangular" sx={{ aspectRatio: "1 / 1", borderRadius: 3 }} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton width="40%" />
          <Skeleton width="80%" height={48} />
          <Skeleton width="30%" height={36} sx={{ mt: 2 }} />
          <Skeleton width="100%" height={120} sx={{ mt: 3 }} />
          <Skeleton width="60%" height={56} sx={{ mt: 3 }} />
        </Grid>
      </Grid>
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!product) return null;

  const priceStr = product.price
    ? formatMoney(product.price.cent_amount, product.price.currency, product.price.fraction ?? 2)
    : "Price unavailable";

  return (
    <Box sx={{ pb: { xs: 10, md: 0 } }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Shop
        </Link>
        {product.category && (
          <Link
            component={RouterLink}
            to={`/?category=${encodeURIComponent(product.category)}`}
            color="inherit"
          >
            {product.category}
          </Link>
        )}
        <Typography color="text.primary" noWrap sx={{ maxWidth: { xs: 160, sm: "none" } }}>
          {product.name}
        </Typography>
      </Breadcrumbs>

      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid item xs={12} md={6}>
          <Paper
            variant="outlined"
            sx={{
              aspectRatio: "1 / 1",
              borderRadius: 3,
              overflow: "hidden",
              bgcolor: "#f3f4f6",
              position: "relative"
            }}
          >
            <Box
              component="img"
              src={
                imgError
                  ? placeholderImg(product.name)
                  : product.image_url || placeholderImg(product.name)
              }
              alt={product.name}
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            <Stack
              direction="row"
              spacing={1}
              sx={{ position: "absolute", top: 12, right: 12 }}
            >
              <Tooltip title="Wishlist" arrow>
                <IconButton
                  size="small"
                  sx={{ bgcolor: "background.paper", boxShadow: 1, "&:hover": { bgcolor: "background.paper" } }}
                >
                  <FavoriteBorderIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Share" arrow>
                <IconButton
                  size="small"
                  onClick={onShare}
                  sx={{ bgcolor: "background.paper", boxShadow: 1, "&:hover": { bgcolor: "background.paper" } }}
                >
                  <ShareOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          {product.brand && (
            <Typography
              variant="overline"
              color="secondary.main"
              sx={{ fontWeight: 700, letterSpacing: 1 }}
            >
              {product.brand}
            </Typography>
          )}
          <Typography variant="h4" sx={{ mb: 1.5, mt: 0.5 }}>
            {product.name}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2.5, flexWrap: "wrap", gap: 1 }}>
            {product.category && (
              <Chip label={product.category} size="small" variant="outlined" />
            )}
            {product.sku && (
              <Chip
                label={`SKU: ${product.sku}`}
                size="small"
                variant="outlined"
                sx={{ fontFamily: "monospace" }}
              />
            )}
          </Stack>

          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              {priceStr}
            </Typography>
            {product.price && (
              <Typography variant="body2" color="text.secondary">
                inclusive of all taxes
              </Typography>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="subtitle2" sx={{ mb: 1, color: "text.secondary" }}>
            Description
          </Typography>
          <Typography
            variant="body1"
            color="text.primary"
            sx={{ whiteSpace: "pre-wrap", lineHeight: 1.65 }}
          >
            {product.description || "No description provided."}
          </Typography>

          <Divider sx={{ my: 3 }} />

          {/* Trust badges */}
          <Grid container spacing={1.5} sx={{ mb: 3 }}>
            {[
              { icon: <LocalShippingOutlinedIcon fontSize="small" />, text: "Free delivery" },
              { icon: <ReplayOutlinedIcon fontSize="small" />, text: "Easy returns" },
              { icon: <VerifiedOutlinedIcon fontSize="small" />, text: "Authentic product" }
            ].map(b => (
              <Grid item xs={6} sm={4} key={b.text}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: "text.secondary" }}>
                  {b.icon}
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {b.text}
                  </Typography>
                </Stack>
              </Grid>
            ))}
          </Grid>

          {/* Desktop add-to-cart */}
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{ display: { xs: "none", md: "flex" } }}
          >
            <QtyStepper value={qty} onChange={setQty} />
            <Button
              variant="contained"
              size="large"
              startIcon={<AddShoppingCartIcon />}
              onClick={onAdd}
              disabled={!product.price || adding}
              sx={{ flex: 1 }}
            >
              {adding ? "Adding..." : "Add to cart"}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      {/* Mobile sticky bottom bar */}
      <Paper
        elevation={8}
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          p: 1.5,
          gap: 1.5,
          alignItems: "center",
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          zIndex: 1100
        }}
      >
        <QtyStepper value={qty} onChange={setQty} />
        <Button
          variant="contained"
          size="large"
          startIcon={<AddShoppingCartIcon />}
          onClick={onAdd}
          disabled={!product.price || adding}
          sx={{ flex: 1 }}
        >
          {adding ? "Adding..." : `Add · ${priceStr}`}
        </Button>
      </Paper>
    </Box>
  );
};

export default ProductDetail;
