import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  TextField,
  Pagination,
  Skeleton,
  Alert,
  Stack,
  Chip,
  InputAdornment,
  MenuItem,
  IconButton,
  Paper
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import { useSearchParams } from "react-router-dom";
import { ProductAPI } from "../api/endpoints";
import ProductCard from "../components/ProductCard";
import { extractError } from "../api/client";

const PAGE_SIZE = 24;
const GRID_BREAKPOINTS = { xs: 6, sm: 4, md: 3, lg: 2 };

const useDebounced = (value, delay = 350) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
};

const ProductList = ({ mode = "list" }) => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const sort = params.get("sort") || "";
  const page = Number(params.get("page") || 1);

  const [data, setData] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [localCategory, setLocalCategory] = useState(category);
  const [localBrand, setLocalBrand] = useState(brand);
  const [localQuery, setLocalQuery] = useState(q);

  const debCategory = useDebounced(localCategory);
  const debBrand = useDebounced(localBrand);
  const debQuery = useDebounced(localQuery);

  // Track first render so debounce doesn't immediately clobber URL params
  const firstRender = useRef(true);

  // Sync URL when debounced values change (filter mode)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (mode === "list") {
      const next = new URLSearchParams(params);
      if (debCategory) next.set("category", debCategory);
      else next.delete("category");
      if (debBrand) next.set("brand", debBrand);
      else next.delete("brand");
      next.set("page", "1");
      setParams(next, { replace: true });
    } else if (mode === "search") {
      const next = new URLSearchParams(params);
      if (debQuery) next.set("q", debQuery);
      else next.delete("q");
      next.set("page", "1");
      setParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debCategory, debBrand, debQuery, mode]);

  // Reset local inputs when URL params change externally (e.g. clicking a filter chip)
  useEffect(() => {
    setLocalCategory(category);
    setLocalBrand(brand);
    setLocalQuery(q);
  }, [category, brand, q]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    const offset = (page - 1) * PAGE_SIZE;
    const call =
      mode === "search"
        ? ProductAPI.search({ q, limit: PAGE_SIZE, offset })
        : ProductAPI.list({
            category: category || undefined,
            brand: brand || undefined,
            sort: sort || undefined,
            limit: PAGE_SIZE,
            offset
          });

    call
      .then(res => {
        if (alive) setData(res || { items: [] });
      })
      .catch(err => {
        if (alive) setError(extractError(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [mode, q, category, brand, sort, page]);

  const items = data.items || [];
  // Robust page count: prefer server total if provided, else infer from page size.
  const totalPages = useMemo(() => {
    if (typeof data.total === "number") return Math.max(1, Math.ceil(data.total / PAGE_SIZE));
    if (items.length === PAGE_SIZE) return page + 1; // probably more
    return page; // last page
  }, [data.total, items.length, page]);

  const updateParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    next.set("page", "1");
    setParams(next);
  };

  const onPageChange = (_, p) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilters = [
    category && { key: "category", label: category },
    brand && { key: "brand", label: brand }
  ].filter(Boolean);

  const headerTitle = mode === "search"
    ? (q ? `Results for "${q}"` : "Search products")
    : "Shop all products";

  const headerSub = mode === "search"
    ? `${items.length} item${items.length === 1 ? "" : "s"} found`
    : "Curated essentials at honest prices";

  return (
    <Box>
      {/* Hero header */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: 3,
          background:
            "linear-gradient(135deg, rgba(255,106,61,0.08) 0%, rgba(255,106,61,0) 60%), #fff"
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ md: "center" }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" sx={{ mb: 0.5 }}>
              {headerTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {headerSub}
            </Typography>
          </Box>

          {mode === "search" ? (
            <TextField
              size="small"
              placeholder="Search products"
              value={localQuery}
              onChange={e => setLocalQuery(e.target.value)}
              sx={{ minWidth: { xs: "100%", md: 320 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: localQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setLocalQuery("")}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          ) : (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.25}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <TextField
                size="small"
                label="Category"
                value={localCategory}
                onChange={e => setLocalCategory(e.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 160 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <TuneIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
              />
              <TextField
                size="small"
                label="Brand"
                value={localBrand}
                onChange={e => setLocalBrand(e.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 160 } }}
              />
              <TextField
                size="small"
                select
                label="Sort"
                value={sort}
                onChange={e => updateParam("sort", e.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 160 } }}
              >
                <MenuItem value="">Featured</MenuItem>
                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                <MenuItem value="price_desc">Price: High to Low</MenuItem>
                <MenuItem value="newest">Newest</MenuItem>
              </TextField>
            </Stack>
          )}
        </Stack>

        {activeFilters.length > 0 && (
          <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap", gap: 1 }}>
            {activeFilters.map(f => (
              <Chip
                key={f.key}
                label={`${f.key}: ${f.label}`}
                size="small"
                onDelete={() => updateParam(f.key, "")}
              />
            ))}
            <Chip
              label="Clear all"
              size="small"
              variant="outlined"
              onClick={() => {
                const next = new URLSearchParams();
                setParams(next);
              }}
            />
          </Stack>
        )}
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
        {loading
          ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <Grid key={i} item {...GRID_BREAKPOINTS}>
                <Skeleton
                  variant="rectangular"
                  sx={{ aspectRatio: "1 / 1", borderRadius: 2 }}
                />
                <Skeleton width="80%" sx={{ mt: 1 }} />
                <Skeleton width="40%" />
              </Grid>
            ))
          : items.map(p => (
              <Grid key={p.product_id} item {...GRID_BREAKPOINTS}>
                <ProductCard product={p} />
              </Grid>
            ))}
      </Grid>

      {!loading && items.length === 0 && (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <SearchIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
          <Typography variant="h6" gutterBottom>
            No products found
          </Typography>
          <Typography color="text.secondary">
            Try adjusting your filters or searching for something else.
          </Typography>
        </Box>
      )}

      {!loading && totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <Pagination
            page={page}
            count={totalPages}
            onChange={onPageChange}
            shape="rounded"
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
};

export default ProductList;
