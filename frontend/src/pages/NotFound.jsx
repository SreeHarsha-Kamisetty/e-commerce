import React from "react";
import { Box, Typography, Button, Stack } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import SentimentDissatisfiedOutlinedIcon from "@mui/icons-material/SentimentDissatisfiedOutlined";

const NotFound = () => (
  <Box sx={{ textAlign: "center", py: { xs: 8, md: 12 } }}>
    <Box
      sx={{
        display: "inline-flex",
        p: 3,
        mb: 3,
        borderRadius: "50%",
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider"
      }}
    >
      <SentimentDissatisfiedOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
    </Box>
    <Typography
      variant="h2"
      sx={{ fontWeight: 800, letterSpacing: "-0.04em", mb: 1 }}
    >
      404
    </Typography>
    <Typography variant="h5" sx={{ mb: 1 }}>
      Page not found
    </Typography>
    <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 420, mx: "auto" }}>
      The page you're looking for doesn't exist or has moved. Try heading back home or searching for what you need.
    </Typography>
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
      <Button
        component={RouterLink}
        to="/"
        variant="contained"
        size="large"
        startIcon={<HomeOutlinedIcon />}
      >
        Back home
      </Button>
      <Button
        component={RouterLink}
        to="/search?q="
        variant="outlined"
        size="large"
        startIcon={<SearchIcon />}
      >
        Search products
      </Button>
    </Stack>
  </Box>
);

export default NotFound;
