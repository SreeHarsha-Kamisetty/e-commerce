import React, { useState } from "react";
import {
  Card,
  CardActionArea,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress
} from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { formatMoney } from "../utils/money";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSnack } from "../context/SnackbarContext";
import { extractError } from "../api/client";

const placeholderImg = name =>
  `https://placehold.co/600x600/f3f4f6/0b0f19?text=${encodeURIComponent(name || "Product")}`;

const ProductCard = ({ product }) => {
  const price = product.price;
  const [imgError, setImgError] = useState(false);
  const [adding, setAdding] = useState(false);
  const { add } = useCart();
  const { token } = useAuth();
  const snack = useSnack();
  const navigate = useNavigate();

  const handleQuickAdd = async e => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      navigate("/login", { state: { from: `/product/${product.product_id}` } });
      return;
    }
    if (!price) return;
    setAdding(true);
    try {
      await add(product.product_id, 1, price.currency || "USD");
      snack.success(`Added ${product.name} to cart`);
    } catch (err) {
      snack.error(extractError(err));
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card
      sx={{
        position: "relative",
        contentVisibility: "auto",
        containIntrinsicSize: "320px",
        overflow: "hidden",
        "&:hover": {
          borderColor: "text.primary",
          transform: "translateY(-2px)",
          boxShadow: "0 12px 28px -12px rgba(11,15,25,.18)"
        },
        "&:hover .pc-quick-add": {
          opacity: 1,
          transform: "translateY(0)"
        },
        "&:hover .pc-img": {
          transform: "scale(1.04)"
        }
      }}
    >
      <CardActionArea component={RouterLink} to={`/product/${product.product_id}`}>
        <Box
          sx={{
            position: "relative",
            aspectRatio: "1 / 1",
            bgcolor: "#f3f4f6",
            overflow: "hidden",
            display: "block"
          }}
        >
          <Box
            className="pc-img"
            component="img"
            src={imgError ? placeholderImg(product.name) : product.image_url || placeholderImg(product.name)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              transition: "transform .45s cubic-bezier(.2,.7,.2,1)"
            }}
          />
          {product.brand && (
            <Chip
              label={product.brand}
              size="small"
              sx={{
                position: "absolute",
                top: 10,
                left: 10,
                bgcolor: "background.paper",
                color: "text.primary",
                fontSize: 10,
                height: 22,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                boxShadow: "0 2px 6px rgba(11,15,25,.06)"
              }}
            />
          )}
          <Tooltip title="Add to cart" arrow placement="left">
            <IconButton
              className="pc-quick-add"
              onClick={handleQuickAdd}
              disabled={adding || !price}
              sx={{
                position: "absolute",
                bottom: 10,
                right: 10,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                width: 38,
                height: 38,
                opacity: { xs: 1, md: 0 },
                transform: { xs: "translateY(0)", md: "translateY(6px)" },
                transition: "opacity .25s ease, transform .25s ease, background-color .2s ease",
                boxShadow: "0 6px 18px rgba(11,15,25,.25)",
                "&:hover": { bgcolor: "secondary.main" },
                "&.Mui-disabled": { bgcolor: "action.disabledBackground", color: "text.disabled" }
              }}
            >
              {adding ? (
                <CircularProgress size={16} sx={{ color: "inherit" }} />
              ) : (
                <AddShoppingCartIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Box>
        <CardContent sx={{ px: 1.75, py: 1.5 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 40,
              lineHeight: 1.35
            }}
          >
            {product.name}
          </Typography>
          {product.category && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.25 }}
            >
              {product.category}
            </Typography>
          )}
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 0.75,
              mt: 1
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: "-0.01em" }}>
              {price ? formatMoney(price.cent_amount, price.currency, price.fraction) : "—"}
            </Typography>
            {price && (
              <Typography variant="caption" color="text.secondary">
                incl. taxes
              </Typography>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default ProductCard;
