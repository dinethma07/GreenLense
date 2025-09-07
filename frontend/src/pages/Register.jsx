// src/pages/Register.jsx
import React, { useState } from "react";
import {
  Box,
  Paper,
  Grid,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
  createTheme,
  ThemeProvider,
  Link as MuiLink,
} from "@mui/material";
import { Visibility, VisibilityOff, PersonAdd as PersonAddIcon } from "@mui/icons-material";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1976d2" },
    secondary: { main: "#ef5350" }, // tomato accent
  },
  shape: { borderRadius: 16 },
});

export default function Register() {
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
    firstname: "",
    lastname: "",
    nic: "",
    birthday: "",
    telno: "",
  });

  const handleChange = (e) => {
    setErr(""); setOk("");
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const validate = () => {
    const {
      email, password, confirmPassword,
      username, firstname, lastname, nic, birthday, telno
    } = form;

    if (!email || !password || !confirmPassword || !username || !firstname || !lastname || !nic || !birthday || !telno) {
      setErr("Please fill all fields.");
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErr("Enter a valid email.");
      return false;
    }
    if (password.length < 6) {
      setErr("Password must be at least 6 characters.");
      return false;
    }
    if (password !== confirmPassword) {
      setErr("Passwords do not match.");
      return false;
    }
    // Very light checks
    if (!/^\+?\d[\d\s-]{6,}$/.test(telno)) {
      setErr("Enter a valid phone number.");
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErr(""); setOk("");

    try {
      const payload = {
        email: form.email.trim(),
        password: form.password,
        username: form.username.trim(),
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        nic: form.nic.trim(),
        birthday: form.birthday, // YYYY-MM-DD
        telno: form.telno.trim(),
        type: "user",            // <-- forced "user"
      };

      const { data } = await api.post("/auth/register", payload);

      // We’re not using email verification, so just show success and route to login
      setOk("Account created successfully. You can sign in now.");
      setTimeout(() => navigate("/login", { replace: true }), 800);

      // If you want to auto-login, you could call /auth/login here
      // and redirect based on returned type.
    } catch (error) {
      const msg = error?.response?.data?.error
        || error?.response?.data?.details
        || "Registration failed. Try again.";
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
          sx={{ width: "100%", maxWidth: 880, p: 4, backdropFilter: "blur(8px)" }}
          component="form"
          onSubmit={onSubmit}
        >
          <Typography variant="h4" fontWeight={700} textAlign="center" mb={1}>
            Create your account
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={2}>
            Fill in your details to get started
          </Typography>

          {err ? <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert> : null}
          {ok ? <Alert severity="success" sx={{ mb: 2 }}>{ok}</Alert> : null}

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField label="First name" name="firstname" value={form.firstname} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="Last name" name="lastname" value={form.lastname} onChange={handleChange} fullWidth />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField label="Username" name="username" value={form.username} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="NIC" name="nic" value={form.nic} onChange={handleChange} fullWidth />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Birthday"
                name="birthday"
                type="date"
                value={form.birthday}
                onChange={handleChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField label="Phone number" name="telno" value={form.telno} onChange={handleChange} fullWidth />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                fullWidth
                autoComplete="email"
              />
            </Grid>
            <Grid item xs={12} md={6} />

            <Grid item xs={12} md={6}>
              <TextField
                label="Password"
                name="password"
                type={showPwd ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                fullWidth
                autoComplete="new-password"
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
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Confirm password"
                name="confirmPassword"
                type={showPwd2 ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                fullWidth
                autoComplete="new-password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPwd2((s) => !s)} edge="end" aria-label="toggle password">
                        {showPwd2 ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={<PersonAddIcon />}
            disabled={loading}
            sx={{ mt: 3, py: 1.2, fontWeight: 700 }}
          >
            {loading ? "Creating..." : "Create account"}
          </Button>

          <Typography variant="body2" color="text.secondary" mt={2}>
            Already have an account?{" "}
            <MuiLink component={Link} to="/login" underline="hover">
              Sign in
            </MuiLink>
          </Typography>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
