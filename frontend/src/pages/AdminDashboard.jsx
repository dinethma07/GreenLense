
import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Container, Paper, Typography, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TablePagination, IconButton, Button,
  Stack, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Divider,
  CircularProgress, Tooltip, MenuItem, Grid, Alert
} from "@mui/material";
import { Search, Refresh, Visibility, Logout, Edit, Delete } from "@mui/icons-material";
import api from "../utils/api";

function formatWhen(ts) {
  if (!ts?._seconds) return "";
  return new Date(ts._seconds * 1000).toLocaleString();
}
function pct(x) {
  if (typeof x !== "number") return "";
  return Math.round(x * 100) + "%";
}

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRpp] = useState(10);

  const [openPredDlg, setOpenPredDlg] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [preds, setPreds] = useState([]);
  const [loadingPreds, setLoadingPreds] = useState(false);

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editErr, setEditErr] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    email: "", username: "", firstname: "", lastname: "", telno: "", type: "user", password: ""
  });

  // Delete confirm
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const { data } = await api.get("/admin/users?limit=200");
      setUsers(data.items || []);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter(u =>
      (u.email || "").toLowerCase().includes(s) ||
      (u.username || "").toLowerCase().includes(s) ||
      (u.firstname || "").toLowerCase().includes(s) ||
      (u.lastname || "").toLowerCase().includes(s)
    );
  }, [q, users]);

  const pageRows = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  const openPredictions = async (u) => {
    setSelectedUser(u);
    setOpenPredDlg(true);
    setLoadingPreds(true);
    try {
      const { data } = await api.get(`/admin/users/${encodeURIComponent(u.uid)}/predictions?limit=100`);
      setPreds(data.items || []);
    } finally {
      setLoadingPreds(false);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("idToken");
      localStorage.removeItem("uid");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("email");
      localStorage.removeItem("type");
    } catch {}
    window.location.replace("/login");
  };

  // ---- Edit user ----
  const startEdit = (u) => {
    setSelectedUser(u);
    setEditForm({
      email: u.email || "",
      username: u.username || "",
      firstname: u.firstname || "",
      lastname: u.lastname || "",
      telno: u.telno || "",
      type: (u.type || "user"),
      password: "" // optional
    });
    setEditErr("");
    setEditOpen(true);
  };
  const saveEdit = async () => {
    setSavingEdit(true);
    setEditErr("");
    try {
      const payload = { ...editForm };
      if (!payload.password) delete payload.password; // don't send empty password
      const { data } = await api.patch(`/admin/users/${encodeURIComponent(selectedUser.uid)}`, payload);
      // update list
      setUsers(prev => prev.map(x => x.uid === selectedUser.uid ? { ...x, ...data.user } : x));
      setEditOpen(false);
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || "Update failed";
      setEditErr(msg);
    } finally {
      setSavingEdit(false);
    }
  };

  // ---- Delete user ----
  const startDelete = (u) => { setSelectedUser(u); setConfirmOpen(true); };
  const doDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${encodeURIComponent(selectedUser.uid)}`);
      setUsers(prev => prev.filter(x => x.uid !== selectedUser.uid));
      setConfirmOpen(false);
      if (openPredDlg) setOpenPredDlg(false);
    } catch (e) {
      alert(e?.response?.data?.error || e.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", background:
      "radial-gradient(1200px 600px at 10% 10%, rgba(239,83,80,0.08), transparent), radial-gradient(1000px 500px at 90% 90%, rgba(25,118,210,0.08), transparent), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)" }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h4" fontWeight={800}>Admin Dashboard</Typography>
          <Button onClick={handleLogout} variant="outlined" startIcon={<Logout />} size="small">Logout</Button>
        </Stack>

        <Paper sx={{ p: 2.5, borderRadius: 3 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Search sx={{ opacity: 0.6 }} />
            <TextField
              placeholder="Search by email, username or name..."
              value={q}
              onChange={(e) => { setPage(0); setQ(e.target.value); }}
              size="small"
              fullWidth
            />
            <Tooltip title="Refresh">
              <span>
                <IconButton onClick={loadUsers} disabled={loadingUsers}>
                  {loadingUsers ? <CircularProgress size={20} /> : <Refresh />}
                </IconButton>
              </span>
            </Tooltip>
          </Stack>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.map((u) => (
                  <TableRow key={u.uid} hover>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.username}</TableCell>
                    <TableCell>{[u.firstname, u.lastname].filter(Boolean).join(" ")}</TableCell>
                    <TableCell>{u.telno || "-"}</TableCell>
                    <TableCell>
                      <Chip size="small" label={u.type} color={u.type === "admin" ? "warning" : "primary"} />
                    </TableCell>
                    <TableCell>{formatWhen(u.createdAt)}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" variant="outlined" startIcon={<Visibility />} onClick={() => openPredictions(u)}>
                          Predictions
                        </Button>
                        <Tooltip title="Edit user">
                          <IconButton size="small" onClick={() => startEdit(u)}><Edit fontSize="small" /></IconButton>
                        </Tooltip>
                        <Tooltip title="Delete user">
                          <IconButton size="small" color="error" onClick={() => startDelete(u)}><Delete fontSize="small" /></IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {!loadingUsers && !pageRows.length && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, color: "text.secondary" }}>
                      No users found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>
      </Container>

      {/* Predictions dialog */}
      <Dialog open={openPredDlg} onClose={() => setOpenPredDlg(false)} fullWidth maxWidth="md">
        <DialogTitle>
          {selectedUser ? `Predictions — ${selectedUser.email}` : "Predictions"}
        </DialogTitle>
        <DialogContent dividers>
          {loadingPreds ? (
            <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
              <CircularProgress />
            </Box>
          ) : !preds.length ? (
            <Typography color="text.secondary">No predictions for this user.</Typography>
          ) : (
            <Box>
              {preds.map((p) => (
                <Paper key={p.id} variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: 2 }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    {p.imageDataUrl ? (
                      <img
                        src={p.imageDataUrl}
                        alt="thumb"
                        width={64}
                        height={64}
                        style={{ borderRadius: 8, objectFit: "cover" }}
                      />
                    ) : (
                      <Box sx={{ width: 64, height: 64, bgcolor: "#eee", borderRadius: 1 }} />
                    )}
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle1" fontWeight={700}>
                          {String(p.disease || "").replaceAll("_", " ")}
                        </Typography>
                        <Chip size="small" label={pct(p.confidence)} />
                      </Stack>
                      {p.description && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {p.description}
                        </Typography>
                      )}
                      {Array.isArray(p.recommendations) && p.recommendations.length > 0 && (
                        <>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2" fontWeight={600}>Recommendations</Typography>
                          <ul style={{ marginTop: 6, marginBottom: 0, paddingLeft: 18 }}>
                            {p.recommendations.map((r, i) => <li key={i}><Typography variant="body2">{r}</Typography></li>)}
                          </ul>
                        </>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 180, textAlign: "right" }}>
                      {formatWhen(p.createdAt)}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPredDlg(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Edit user dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit user</DialogTitle>
        <DialogContent dividers>
          {editErr && <Alert severity="error" sx={{ mb: 2 }}>{editErr}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label="Email" value={editForm.email}
              onChange={(e)=>setEditForm(s=>({...s,email:e.target.value}))} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth label="Username" value={editForm.username}
              onChange={(e)=>setEditForm(s=>({...s,username:e.target.value}))} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth label="Phone" value={editForm.telno}
              onChange={(e)=>setEditForm(s=>({...s,telno:e.target.value}))} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth label="First name" value={editForm.firstname}
              onChange={(e)=>setEditForm(s=>({...s,firstname:e.target.value}))} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth label="Last name" value={editForm.lastname}
              onChange={(e)=>setEditForm(s=>({...s,lastname:e.target.value}))} /></Grid>
            <Grid item xs={12} md={6}>
              <TextField select fullWidth label="Type" value={editForm.type}
                onChange={(e)=>setEditForm(s=>({...s,type:e.target.value}))} disabled>
                <MenuItem value="user">user</MenuItem>
                <MenuItem value="admin">admin</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Password (optional)" type="password" value={editForm.password}
                onChange={(e)=>setEditForm(s=>({...s,password:e.target.value}))}
                helperText="Leave blank to keep existing password" disabled />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={savingEdit}>Cancel</Button>
          <Button onClick={saveEdit} variant="contained" disabled={savingEdit}>
            {savingEdit ? <CircularProgress size={20} /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Delete user</DialogTitle>
        <DialogContent dividers>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{selectedUser?.email}</strong>? This removes their profile and
            all prediction records. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={deleting}>Cancel</Button>
          <Button onClick={doDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? <CircularProgress size={20} /> : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
