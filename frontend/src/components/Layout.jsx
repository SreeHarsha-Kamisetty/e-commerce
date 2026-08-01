import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  IconButton,
  Badge,
  Button,
  InputBase,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  useMediaQuery
} from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SearchIcon from "@mui/icons-material/Search";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StorefrontIcon from "@mui/icons-material/Storefront";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { Link as RouterLink, useNavigate, Outlet, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Logo = ({ small }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    <Box
      sx={{
        width: small ? 28 : 32,
        height: small ? 28 : 32,
        borderRadius: 1.5,
        bgcolor: "secondary.main",
        display: "grid",
        placeItems: "center",
        color: "secondary.contrastText",
        boxShadow: "0 4px 14px rgba(255,106,61,.35)"
      }}
    >
      <StorefrontIcon sx={{ fontSize: small ? 16 : 18 }} />
    </Box>
    <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
      Shopline
    </Typography>
  </Box>
);

const Layout = () => {
  const { itemCount } = useCart();
  const { customer, logout } = useAuth();
  const [anchor, setAnchor] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));

  // Reset search input on navigation
  useEffect(() => {
    if (!location.pathname.startsWith("/search")) setQ("");
  }, [location.pathname]);

  const onSearch = e => {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      setDrawer(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: { xs: 1, sm: 2 }, minHeight: { xs: 60, sm: 68 } }}>
          {isMobile && (
            <IconButton edge="start" onClick={() => setDrawer(true)} aria-label="menu">
              <MenuIcon />
            </IconButton>
          )}

          <Box
            component={RouterLink}
            to="/"
            sx={{ color: "inherit", textDecoration: "none", flexShrink: 0 }}
          >
            <Logo />
          </Box>

          <Box
            component="form"
            onSubmit={onSearch}
            sx={{
              flex: 1,
              maxWidth: 560,
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              bgcolor: alpha(muiTheme.palette.text.primary, 0.04),
              border: "1px solid transparent",
              borderRadius: 2.5,
              px: 1.5,
              mx: { sm: 2, md: 4 },
              transition: "all .2s ease",
              "&:focus-within": {
                bgcolor: "background.paper",
                borderColor: "divider",
                boxShadow: `0 0 0 4px ${alpha(muiTheme.palette.text.primary, 0.04)}`
              }
            }}
          >
            <SearchIcon fontSize="small" sx={{ color: "text.secondary", mr: 1 }} />
            <InputBase
              placeholder="Search products, brands and more"
              value={q}
              onChange={e => setQ(e.target.value)}
              sx={{ flex: 1, fontSize: 14, py: 1 }}
              inputProps={{ "aria-label": "search" }}
            />
            {q && (
              <IconButton size="small" onClick={() => setQ("")} aria-label="clear search">
                <CloseIcon fontSize="small" />
              </IconButton>
            )}
          </Box>

          <Box sx={{ flexGrow: 1, display: { sm: "none" } }} />

          {/* Mobile: search icon link */}
          <IconButton
            sx={{ display: { xs: "inline-flex", sm: "none" } }}
            onClick={() => navigate("/search?q=")}
            aria-label="search"
          >
            <SearchIcon />
          </IconButton>

          <Button
            component={RouterLink}
            to="/orders"
            color="inherit"
            sx={{ display: { xs: "none", md: "inline-flex" } }}
          >
            Orders
          </Button>

          <Tooltip title="Cart" arrow>
            <IconButton component={RouterLink} to="/cart" color="inherit" aria-label="cart">
              <Badge badgeContent={itemCount} color="secondary" overlap="circular">
                <ShoppingCartOutlinedIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {customer ? (
            <>
              <Tooltip title="Account" arrow>
                <IconButton onClick={e => setAnchor(e.currentTarget)} sx={{ ml: 0.5 }}>
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: "secondary.main",
                      fontSize: 13,
                      fontWeight: 700,
                      boxShadow: "0 2px 8px rgba(255,106,61,.35)"
                    }}
                  >
                    {customer.customer_name?.[0]?.toUpperCase() || "U"}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                PaperProps={{
                  variant: "outlined",
                  sx: { mt: 1, minWidth: 220, boxShadow: "0 8px 24px rgba(11,15,25,.08)" }
                }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                    {customer.customer_name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    +91 {customer.phone_number}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem
                  onClick={() => {
                    setAnchor(null);
                    navigate("/orders");
                  }}
                >
                  <ReceiptLongOutlinedIcon fontSize="small" sx={{ mr: 1.5 }} />
                  My orders
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setAnchor(null);
                    logout();
                    navigate("/");
                  }}
                  sx={{ color: "error.main" }}
                >
                  <LogoutOutlinedIcon fontSize="small" sx={{ mr: 1.5 }} />
                  Log out
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              component={RouterLink}
              to="/login"
              variant="contained"
              startIcon={<PersonOutlineIcon />}
              size="small"
              sx={{ ml: 0.5 }}
            >
              Sign in
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawer} onClose={() => setDrawer(false)}>
        <Box sx={{ width: 280, py: 2 }} role="presentation">
          <Box sx={{ px: 2, pb: 2 }}>
            <Logo />
          </Box>
          <Divider />
          <List>
            <ListItemButton
              component={RouterLink}
              to="/"
              onClick={() => setDrawer(false)}
            >
              <ListItemIcon>
                <HomeOutlinedIcon />
              </ListItemIcon>
              <ListItemText primary="Shop" />
            </ListItemButton>
            <ListItemButton
              component={RouterLink}
              to="/cart"
              onClick={() => setDrawer(false)}
            >
              <ListItemIcon>
                <Badge badgeContent={itemCount} color="secondary">
                  <ShoppingCartOutlinedIcon />
                </Badge>
              </ListItemIcon>
              <ListItemText primary="Cart" />
            </ListItemButton>
            <ListItemButton
              component={RouterLink}
              to="/orders"
              onClick={() => setDrawer(false)}
            >
              <ListItemIcon>
                <ReceiptLongOutlinedIcon />
              </ListItemIcon>
              <ListItemText primary="Orders" />
            </ListItemButton>
            {!customer && (
              <ListItemButton
                component={RouterLink}
                to="/login"
                onClick={() => setDrawer(false)}
              >
                <ListItemIcon>
                  <PersonOutlineIcon />
                </ListItemIcon>
                <ListItemText primary="Sign in" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>

      <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 3, md: 4 } }}>
        <Outlet />
      </Container>

      <Box
        component="footer"
        sx={{
          py: 4,
          mt: 6,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper"
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2
            }}
          >
            <Logo small />
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} Shopline · Crafted with care
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
