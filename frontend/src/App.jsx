import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Eager — first paint route
import ProductList from "./pages/ProductList";

// Lazy — secondary routes
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Cart = lazy(() => import("./pages/Cart"));
const Orders = lazy(() => import("./pages/Orders"));
const OrderDetail = lazy(() => import("./pages/OrderDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));

const RouteFallback = () => (
  <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
    <CircularProgress />
  </Box>
);

const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<ProductList mode="list" />} />
      <Route path="search" element={<ProductList mode="search" />} />
      <Route
        path="product/:id"
        element={
          <Suspense fallback={<RouteFallback />}>
            <ProductDetail />
          </Suspense>
        }
      />
      <Route
        path="login"
        element={
          <Suspense fallback={<RouteFallback />}>
            <Login />
          </Suspense>
        }
      />
      <Route
        path="signup"
        element={
          <Suspense fallback={<RouteFallback />}>
            <Signup />
          </Suspense>
        }
      />
      <Route
        path="cart"
        element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback />}>
              <Cart />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="orders"
        element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback />}>
              <Orders />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="orders/:id"
        element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback />}>
              <OrderDetail />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={
          <Suspense fallback={<RouteFallback />}>
            <NotFound />
          </Suspense>
        }
      />
    </Route>
  </Routes>
);

export default App;
