// src/pages/Login.jsx
import React, { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  createTheme,
  ThemeProvider,
  Link as MuiLink,
} from "@mui/material";
import { Visibility, VisibilityOff, Login as LoginIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { Link } from "react-router-dom";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1976d2" },
    secondary: { main: "#ef5350" }, // tomato-ish accent
  },
  shape: { borderRadius: 16 },
});

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleChange = (e) => {
    setErr("");
    const { name, value, checked, type } = e.target;
    setForm((s) => ({ ...s, [name]: type === "checkbox" ? checked : value }));
  };

  const validate = () => {
    if (!form.email.trim() || !form.password) {
      setErr("Email and password are required.");
      return false;
    }
    // super light email check
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setErr("Please enter a valid email.");
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErr("");

    try {
      const { data } = await api.post("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      // Persist tokens if needed
      if (form.remember) {
        localStorage.setItem("idToken", data.idToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("uid", data.uid);
        localStorage.setItem("email", data.email);
        localStorage.setItem("type", data.type);
      }

      // route by type
      if (data.type === "admin") navigate("/dashboard", { replace: true });
      else navigate("/home", { replace: true });
    } catch (error) {
      const msg =
        error?.response?.data?.error ||
        error?.response?.data?.details ||
        "Login failed. Please check your credentials.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          p: 2,
          background:
            "radial-gradient(1200px 600px at 10% 10%, rgba(239,83,80,0.15), transparent), radial-gradient(1000px 500px at 90% 90%, rgba(25,118,210,0.15), transparent), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)",
        }}
      >
        <Paper
          elevation={8}
          sx={{
            width: "100%",
            maxWidth: 420,
            p: 4,
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.4)",
          }}
          component="form"
          onSubmit={onSubmit}
        >
          <Box sx={{ mb: 2, textAlign: "center" }}>
            <Typography variant="h4" fontWeight={700}>
              Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Sign in to continue
            </Typography>
          </Box>

          {err ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {err}
            </Alert>
          ) : null}

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            margin="normal"
            autoComplete="email"
            size="medium"
          />

          <TextField
            fullWidth
            label="Password"
            name="password"
            type={showPwd ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            margin="normal"
            autoComplete="current-password"
            size="medium"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPwd((s) => !s)} edge="end" aria-label="toggle password">
                    {showPwd ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 0.5,
              mb: 1.5,
            }}
          >
            <FormControlLabel
              control={<Checkbox name="remember" checked={form.remember} onChange={handleChange} />}
              label="Remember me"
            />
            <MuiLink component="button" type="button" onClick={() => alert("Reset flow TBD")} underline="hover">
              Forgot password?
            </MuiLink>
          </Box>

          <Button
            fullWidth
            type="submit"
            size="large"
            variant="contained"
            startIcon={loading ? null : <LoginIcon />}
            disabled={loading}
            sx={{ py: 1.2, fontWeight: 700 }}
          >
            {loading ? <CircularProgress size={24} /> : "Sign in"}
          </Button>

          <Typography variant="body2" color="text.secondary" align="center" mt={2}>
            Don’t have an account?{" "}
            <MuiLink component={Link} to="/register" underline="hover">
                Create one
            </MuiLink>
          </Typography>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
