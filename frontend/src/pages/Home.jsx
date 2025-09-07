// import React, { useEffect, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Box,
//   Container,
//   Grid,
//   Paper,
//   Typography,
//   Button,
//   IconButton,
//   Chip,
//   LinearProgress,
//   Card,
//   CardMedia,
//   Alert,
//   Stack,
//   Divider,
//   List,
//   ListItem,
//   ListItemIcon,
//   ListItemText,
// } from "@mui/material";
// import {
//   Upload as UploadIcon,
//   RestartAlt,
//   CheckCircle,
//   TaskAlt,
//   Logout,
//   ArrowBack,       // ⬅️ new
// } from "@mui/icons-material";
// import api from "../utils/api";
// import Tomatoimage01 from "../images/homeimage1.jpg";

// const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:5000";

// export default function Home() {
//   const fileInputRef = useRef(null);
//   const [file, setFile] = useState(null);
//   const [previewUrl, setPreviewUrl] = useState("");
//   const [imagePreview, setImagePreview] = useState(null); // { dataUrl, width, height }
//   const [predicting, setPredicting] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [result, setResult] = useState(null); // { disease, confidence, description, recommendations[] }
//   const [history, setHistory] = useState([]);
//   const navigate = useNavigate();

//   // Start on chooser; Advanced shows full content
//   const [mode, setMode] = useState("choose"); // "choose" | "advanced"

//   const handleLogout = () => {
//     try {
//       localStorage.removeItem("idToken");
//       localStorage.removeItem("uid");
//       localStorage.removeItem("refreshToken");
//     } catch {}
//     navigate("/login");
//   };

//   const handleBack = () => {
//     // optional: clear state when going back to chooser
//     setFile(null);
//     setPreviewUrl("");
//     setImagePreview(null);
//     setResult(null);
//     setError("");
//     setPredicting(false);
//     setSaving(false);
//     setMode("choose");
//   };

//   const reset = () => {
//     setFile(null);
//     setPreviewUrl("");
//     setImagePreview(null);
//     setResult(null);
//     setError("");
//   };
//   const onPick = () => fileInputRef.current?.click();

//   const makePreviewDataUrl = (file, maxW = 512, maxH = 512) =>
//     new Promise((resolve, reject) => {
//       const img = new Image();
//       img.onload = () => {
//         const scale = Math.min(maxW / img.width, maxH / img.height, 1);
//         const w = Math.round(img.width * scale);
//         const h = Math.round(img.height * scale);
//         const canvas = document.createElement("canvas");
//         canvas.width = w;
//         canvas.height = h;
//         const ctx = canvas.getContext("2d");
//         ctx.drawImage(img, 0, 0, w, h);
//         const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
//         resolve({ dataUrl, width: w, height: h });
//         URL.revokeObjectURL(img.src);
//       };
//       img.onerror = reject;
//       img.src = URL.createObjectURL(file);
//     });

//   const onFiles = async (files) => {
//     const f = files?.[0];
//     if (!f) return;
//     if (!/^image\//.test(f.type)) {
//       setError("Please select an image file.");
//       return;
//     }
//     setFile(f);
//     setPreviewUrl(URL.createObjectURL(f));
//     setResult(null);
//     setError("");
//     try {
//       const preview = await makePreviewDataUrl(f);
//       setImagePreview(preview);
//     } catch {
//       setImagePreview(null);
//     }
//   };

//   const onDrop = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     onFiles(e.dataTransfer.files);
//   };

//   const fetchHistory = async () => {
//     try {
//       const { data } = await api.get("/results/?limit=6");
//       setHistory(data.items || []);
//     } catch {}
//   };

//   useEffect(() => {
//     fetchHistory();
//     return () => previewUrl && URL.revokeObjectURL(previewUrl);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const classify = async () => {
//     if (!file) return;
//     setPredicting(true);
//     setSaving(false);
//     setError("");
//     setResult(null);

//     try {
//       const fd = new FormData();
//       fd.append("image", file);
//       const res = await fetch(`${API_BASE}/predict`, { method: "POST", body: fd });
//       const json = await res.json();
//       if (!res.ok) throw new Error(json?.error || "Prediction failed");
//       const disease = json.predicted_class;
//       const confidence = json.confidence;

//       let description = "";
//       let recommendations = [];
//       try {
//         const { data: meta } = await api.get(`/diseases/${encodeURIComponent(disease)}`);
//         description = meta?.description || "";
//         recommendations = Array.isArray(meta?.recommendations) ? meta.recommendations : [];
//       } catch {}

//       setResult({ disease, confidence, description, recommendations });

//       setSaving(true);
//       await api.post("/results/", {
//         disease,
//         confidence,
//         description,
//         recommendations,
//         image_data_url: imagePreview?.dataUrl || null,
//         file_name: file?.name || null,
//         image_width: imagePreview?.width || null,
//         image_height: imagePreview?.height || null,
//       });
//       setSaving(false);

//       fetchHistory();
//     } catch (e) {
//       setError(e.message || "Something went wrong.");
//     } finally {
//       setPredicting(false);
//     }
//   };

//   const confidencePct = Math.round((result?.confidence || 0) * 100);

//   return (
//     <Box
//       sx={{
//         minHeight: "100vh",
//         background:
//           "radial-gradient(1200px 600px at 10% 10%, rgba(239,83,80,0.08), transparent), radial-gradient(1000px 500px at 90% 90%, rgba(25,118,210,0.08), transparent), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)",
//       }}
//     >
//       {/* ===================== CHOOSER (shown first) ===================== */}
//       {mode === "choose" && (
//         <Container
//           maxWidth="md"
//           sx={{
//             minHeight: "100vh",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             textAlign: "center",
//           }}
//         >
//           <Stack spacing={3} sx={{ width: "100%" }}>
//             <Typography variant="h4" fontWeight={800}>
//               Choose Your Mode
//             </Typography>
//             <Typography color="text.secondary">
//               Start with the Beginner guide or jump straight into the Advanced tools.
//             </Typography>
//             <Stack
//               direction={{ xs: "column", sm: "row" }}
//               spacing={2}
//               justifyContent="center"
//             >
//               <Button
//                 size="large"
//                 variant="outlined"
//                 onClick={() => navigate("/beginner-guide")}
//               >
//                 Beginner
//               </Button>
//               <Button
//                 size="large"
//                 variant="contained"
//                 onClick={() => setMode("advanced")}
//               >
//                 Advanced
//               </Button>
//             </Stack>
//           </Stack>
//         </Container>
//       )}

//       {/* ===================== ADVANCED (full Home content) ===================== */}
//       {mode === "advanced" && (
//         <>
//           {/* Top bar: Back (to chooser) on left, Logout on right */}
//           <Container maxWidth="lg" sx={{ pt: 3, pb: 0 }}>
//             <Stack direction="row" justifyContent="space-between" alignItems="center">
//               <Button startIcon={<ArrowBack />} onClick={handleBack}>
//                 Back
//               </Button>
//               <Button
//                 onClick={handleLogout}
//                 startIcon={<Logout />}
//                 variant="outlined"
//                 size="small"
//               >
//                 Logout
//               </Button>
//             </Stack>
//           </Container>

//           {/* Hero */}
//           <Container maxWidth="lg" sx={{ pt: 3, pb: 3 }}>
//             <Grid container spacing={3} alignItems="center">
//               <Grid item xs={12} md={6}>
//                 <Typography variant="h3" fontWeight={800} gutterBottom>
//                   Tomato Disease Detector
//                 </Typography>
//                 <Typography color="text.secondary" sx={{ mb: 2 }}>
//                   Upload a tomato leaf image to identify the disease with
//                   confidence and see definitions &amp; remedies.
//                 </Typography>
//                 <Stack direction="row" spacing={1}>
//                   <Chip label="VGG16 model" color="primary" variant="outlined" />
//                   <Chip label="Firestore Meta" color="success" variant="outlined" />
//                 </Stack>
//               </Grid>
//               <Grid item xs={12} md={6}>
//                 <Card sx={{ borderRadius: 4, overflow: "hidden", boxShadow: 6 }}>
//                   <CardMedia
//                     component="img"
//                     height="280"
//                     image={Tomatoimage01}
//                     alt="Tomato plants"
//                   />
//                 </Card>
//               </Grid>
//             </Grid>
//           </Container>

//           {/* Upload + Result */}
//           <Container maxWidth="lg" sx={{ pb: 6 }}>
//             <Grid container spacing={3}>
//               {/* Upload panel */}
//               <Grid item xs={12} md={3}>
//                 <Paper
//                   elevation={8}
//                   sx={{
//                     p: 3,
//                     borderRadius: 4,
//                     border: "1px solid rgba(255,255,255,0.5)",
//                     background: "rgba(255,255,255,0.6)",
//                     backdropFilter: "blur(8px)",
//                   }}
//                   onDragOver={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                   }}
//                   onDrop={onDrop}
//                 >
//                   <Typography variant="h6" fontWeight={700} gutterBottom>
//                     Upload Image
//                   </Typography>
//                   <Box
//                     sx={{
//                       mt: 1,
//                       p: 3,
//                       border: "2px dashed #cfd8dc",
//                       borderRadius: 3,
//                       textAlign: "center",
//                       cursor: "pointer",
//                       "&:hover": { backgroundColor: "rgba(0,0,0,0.02)" },
//                     }}
//                     onClick={onPick}
//                   >
//                     {previewUrl ? (
//                       <img
//                         src={previewUrl}
//                         alt="Preview"
//                         style={{ maxWidth: "100%", borderRadius: 16 }}
//                       />
//                     ) : (
//                       <>
//                         <UploadIcon sx={{ fontSize: 42, mb: 1, opacity: 0.8 }} />
//                         <Typography>
//                           Drag &amp; drop an image here, or click to browse
//                         </Typography>
//                         <Typography variant="body2" color="text.secondary">
//                           PNG, JPG only
//                         </Typography>
//                       </>
//                     )}
//                     <input
//                       ref={fileInputRef}
//                       type="file"
//                       accept="image/*"
//                       hidden
//                       onChange={(e) => onFiles(e.target.files)}
//                     />
//                   </Box>

//                   <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
//                     <Button
//                       variant="contained"
//                       onClick={classify}
//                       disabled={!file || predicting}
//                     >
//                       {predicting ? "Classifying..." : "Classify"}
//                     </Button>
//                     <Button
//                       startIcon={<RestartAlt />}
//                       onClick={reset}
//                       disabled={predicting}
//                     >
//                       Reset
//                     </Button>
//                   </Stack>

//                   {error && (
//                     <Alert severity="error" sx={{ mt: 2 }}>
//                       {error}
//                     </Alert>
//                   )}
//                   {saving && (
//                     <Alert
//                       icon={<CheckCircle fontSize="inherit" />}
//                       severity="info"
//                       sx={{ mt: 2 }}
//                     >
//                       Saving to your history…
//                     </Alert>
//                   )}
//                 </Paper>
//               </Grid>

//               {/* Result panel */}
//               <Grid item xs={12} md={3}>
//                 <Paper
//                   elevation={8}
//                   sx={{
//                     p: 3,
//                     borderRadius: 4,
//                     border: "1px solid rgba(255,255,255,0.5)",
//                     background: "rgba(255,255,255,0.6)",
//                     backdropFilter: "blur(8px)",
//                     minHeight: 260,
//                   }}
//                 >
//                   <Typography variant="h6" fontWeight={700} gutterBottom>
//                     Result
//                   </Typography>

//                   {!result ? (
//                     <Typography color="text.secondary">No prediction yet.</Typography>
//                   ) : (
//                     <Box>
//                       <Stack direction="row" spacing={1} alignItems="center">
//                         <Typography variant="h5" fontWeight={800}>
//                           {result.disease.replaceAll("_", " ")}
//                         </Typography>
//                         <Chip label="saved" size="small" color="success" />
//                       </Stack>

//                       <Typography sx={{ mt: 2, mb: 1 }} color="text.secondary">
//                         Confidence
//                       </Typography>
//                       <LinearProgress variant="determinate" value={confidencePct} />
//                       <Typography variant="body2" sx={{ mt: 0.5 }}>
//                         {confidencePct}%
//                       </Typography>

//                       {result.description && (
//                         <>
//                           <Divider sx={{ my: 2 }} />
//                           <Typography variant="subtitle1" fontWeight={700}>
//                             About this disease
//                           </Typography>
//                           <Typography variant="body2" sx={{ mt: 0.5 }}>
//                             {result.description}
//                           </Typography>
//                         </>
//                       )}

//                       {!!(result.recommendations && result.recommendations.length) && (
//                         <>
//                           <Divider sx={{ my: 2 }} />
//                           <Typography variant="subtitle1" fontWeight={700}>
//                             Recommendations
//                           </Typography>
//                           <List dense sx={{ pt: 0 }}>
//                             {result.recommendations.map((rec, i) => (
//                               <ListItem key={i} sx={{ py: 0 }}>
//                                 <ListItemIcon sx={{ minWidth: 28 }}>
//                                   <TaskAlt fontSize="small" />
//                                 </ListItemIcon>
//                                 <ListItemText
//                                   primaryTypographyProps={{ variant: "body2" }}
//                                   primary={rec}
//                                 />
//                               </ListItem>
//                             ))}
//                           </List>
//                         </>
//                       )}
//                     </Box>
//                   )}
//                 </Paper>
//               </Grid>

//               {/* Mini history */}
//               <Grid item xs={12} md={3}>
//                 <Paper
//                   elevation={0}
//                   sx={{
//                     p: 2.5,
//                     borderRadius: 3,
//                     border: "1px dashed #cfd8dc",
//                   }}
//                 >
//                   <Stack
//                     direction="row"
//                     justifyContent="space-between"
//                     alignItems="center"
//                   >
//                     <Typography fontWeight={700}>Recent Predictions</Typography>
//                     <IconButton size="small" onClick={fetchHistory} title="Refresh">
//                       <RestartAlt fontSize="small" />
//                     </IconButton>
//                   </Stack>
//                   <Divider sx={{ my: 1.5 }} />
//                   {!history.length ? (
//                     <Typography variant="body2" color="text.secondary">
//                       — none yet —
//                     </Typography>
//                   ) : (
//                     <Stack spacing={1}>
//                       {history.map((h) => (
//                         <Stack
//                           key={h.id}
//                           direction="row"
//                           spacing={1.5}
//                           alignItems="center"
//                           sx={{ fontSize: 14 }}
//                         >
//                           {h.imageDataUrl && (
//                             <img
//                               src={h.imageDataUrl}
//                               alt="thumb"
//                               width={36}
//                               height={36}
//                               style={{ borderRadius: 6, objectFit: "cover" }}
//                             />
//                           )}
//                           <Chip
//                             size="small"
//                             label={Math.round((h.confidence || 0) * 100) + "%"}
//                             variant="outlined"
//                           />
//                           <Typography sx={{ fontWeight: 600 }}>
//                             {h.disease?.replaceAll("_", " ")}
//                           </Typography>
//                           <Typography color="text.secondary">
//                             {h.createdAt?._seconds
//                               ? new Date(h.createdAt._seconds * 1000).toLocaleString()
//                               : ""}
//                           </Typography>
//                         </Stack>
//                       ))}
//                     </Stack>
//                   )}
//                 </Paper>
//               </Grid>
//             </Grid>
//           </Container>
//         </>
//       )}
//     </Box>
//   );
// }
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  LinearProgress,
  Card,
  CardMedia,
  Alert,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  Avatar,
} from "@mui/material";
import {
  Upload as UploadIcon,
  RestartAlt,
  CheckCircle,
  TaskAlt,
  Logout,
  ArrowBack, // ⬅️ new
} from "@mui/icons-material";
import api from "../utils/api";
import Tomatoimage01 from "../images/homeimage1.jpg";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:5000";

export default function Home() {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [imagePreview, setImagePreview] = useState(null); // { dataUrl, width, height }
  const [predicting, setPredicting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { disease, confidence, description, recommendations[] }
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  // Start on chooser; Advanced shows full content
  const [mode, setMode] = useState("choose"); // "choose" | "advanced"

  const handleLogout = () => {
    try {
      localStorage.removeItem("idToken");
      localStorage.removeItem("uid");
      localStorage.removeItem("refreshToken");
    } catch {}
    navigate("/login");
  };

  const handleBack = () => {
    // optional: clear state when going back to chooser
    setFile(null);
    setPreviewUrl("");
    setImagePreview(null);
    setResult(null);
    setError("");
    setPredicting(false);
    setSaving(false);
    setMode("choose");
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl("");
    setImagePreview(null);
    setResult(null);
    setError("");
  };
  const onPick = () => fileInputRef.current?.click();

  const makePreviewDataUrl = (file, maxW = 512, maxH = 512) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve({ dataUrl, width: w, height: h });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });

  const onFiles = async (files) => {
    const f = files?.[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) {
      setError("Please select an image file.");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setError("");
    try {
      const preview = await makePreviewDataUrl(f);
      setImagePreview(preview);
    } catch {
      setImagePreview(null);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onFiles(e.dataTransfer.files);
  };

  const fetchHistory = async () => {
    try {
      const { data } = await api.get("/results/?limit=6");
      setHistory(data.items || []);
    } catch {}
  };

  useEffect(() => {
    fetchHistory();
    return () => previewUrl && URL.revokeObjectURL(previewUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const classify = async () => {
    if (!file) return;
    setPredicting(true);
    setSaving(false);
    setError("");
    setResult(null);

    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Prediction failed");
      const disease = json.predicted_class;
      const confidence = json.confidence;

      let description = "";
      let recommendations = [];
      try {
        const { data: meta } = await api.get(
          `/diseases/${encodeURIComponent(disease)}`
        );
        description = meta?.description || "";
        recommendations = Array.isArray(meta?.recommendations)
          ? meta.recommendations
          : [];
      } catch {}

      setResult({ disease, confidence, description, recommendations });

      setSaving(true);
      await api.post("/results/", {
        disease,
        confidence,
        description,
        recommendations,
        image_data_url: imagePreview?.dataUrl || null,
        file_name: file?.name || null,
        image_width: imagePreview?.width || null,
        image_height: imagePreview?.height || null,
      });
      setSaving(false);

      fetchHistory();
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setPredicting(false);
    }
  };

  const confidencePct = Math.round((result?.confidence || 0) * 100);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 600px at 10% 10%, rgba(239,83,80,0.08), transparent), radial-gradient(1000px 500px at 90% 90%, rgba(25,118,210,0.08), transparent), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)",
      }}
    >
      {/* ===================== CHOOSER (shown first) ===================== */}
      {mode === "choose" && (
        <>
          {/* Slim top bar with brand */}
          <AppBar
            elevation={0}
            position="static"
            color="transparent"
            sx={{
              backdropFilter: "blur(8px)",
              borderBottom: "1px solid #e3e7ee",
            }}
          >
            <Toolbar sx={{ py: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  src={Tomatoimage01}
                  alt="GreenLens"
                  sx={{ width: 36, height: 36, borderRadius: 2 }}
                />
                <Typography variant="h6" fontWeight={800} letterSpacing={1.5}>
                  GREENLENS
                </Typography>
              </Stack>
              <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ml:'auto'}}
            >
              
              <Button
                onClick={handleLogout}
                startIcon={<Logout />}
                variant="outlined"
                size="small"
              >
                Logout
              </Button>
            </Stack>
            </Toolbar>
          </AppBar>

          <Container
            maxWidth="lg"
            sx={{
              minHeight: "calc(100vh - 72px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              py: 6,
            }}
          >
            <Grid container spacing={4} alignItems="center">
              {/* Left: branding + CTA */}
              <Grid
                item
                xs={12}
                md={6}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <Paper
                  elevation={8}
                  sx={{
                    p: { xs: 5, md: 10 },
                    borderRadius: 4,
                    background: "rgba(255,255,255,0.6)",
                    border: "1px solid rgba(0,0,0,0.06)",
                    backdropFilter: "blur(10px)",
                    maxWidth: 1000, // ⬅️ cap width
                    width: "100%",
                    mx: "auto", // ⬅️ center the card
                  }}
                >
                  <Stack spacing={2}>
                    <Chip
                      label="Smart Agriculture Assistant"
                      variant="outlined"
                      sx={{ alignSelf: "flex-start" }}
                    />
                    <Typography
                      variant="h3"
                      fontWeight={900}
                      lineHeight={1.1}
                      sx={{
                        background:
                          "linear-gradient(90deg, #0ea5e9 0%, #2563eb 40%, #16a34a 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      GREENLENS
                    </Typography>
                    <Typography color="text.secondary">
                      Choose how you want to begin. Start with the friendly{" "}
                      <strong>Beginner</strong> guide or jump into{" "}
                      <strong>Advanced</strong> tools.
                    </Typography>

                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={2}
                      sx={{ pt: 1 }}
                    >
                      <Button
                        size="large"
                        variant="outlined"
                        onClick={() => navigate("/beginner-guide")}
                        fullWidth
                      >
                        Beginner
                      </Button>
                      <Button
                        size="large"
                        variant="contained"
                        onClick={() => setMode("advanced")}
                        fullWidth
                      >
                        Advanced
                      </Button>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
                      {/* <Chip label="VGG16" size="small" variant="outlined" /> */}
                      <Chip
                        label="Image Classification"
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label="Remedies & Tips"
                        size="small"
                        variant="outlined"
                      />
                    </Stack>
                  </Stack>
                </Paper>
              </Grid>

              {/* Right: nice image */}
              {/* <Grid
                item
                xs={12}
                md={6}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <Card
                  sx={{
                    borderRadius: 5,
                    overflow: "hidden",
                    boxShadow: 8,
                    maxWidth: 560, // ⬅️ cap width
                    width: "100%",
                    mx: "auto", // ⬅️ center the image
                  }}
                >
                  <CardMedia
                    component="img"
                    alt="Tomato plant"
                    image={Tomatoimage01}
                    sx={{ maxHeight: 460, objectFit: "cover" }}
                  />
                </Card>
              </Grid> */}
            </Grid>
          </Container>
        </>
      )}

      {/* ===================== ADVANCED (full Home content) ===================== */}
      {mode === "advanced" && (
        <>
          {/* Top bar: Back (to chooser) on left, Logout on right */}
          <Container maxWidth="lg" sx={{ pt: 3, pb: 0 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Button startIcon={<ArrowBack />} onClick={handleBack}>
                Back
              </Button>
              <Button
                onClick={handleLogout}
                startIcon={<Logout />}
                variant="outlined"
                size="small"
              >
                Logout
              </Button>
            </Stack>
          </Container>

          {/* Hero */}
          <Container maxWidth="lg" sx={{ pt: 3, pb: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h3" fontWeight={800} gutterBottom>
                  Tomato Disease Detector
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  Upload a tomato leaf image to identify the disease with
                  confidence and see definitions &amp; remedies.
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Chip
                    label="VGG16 model"
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    label="Firestore Meta"
                    color="success"
                    variant="outlined"
                  />
                </Stack>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card
                  sx={{ borderRadius: 4, overflow: "hidden", boxShadow: 6 }}
                >
                  <CardMedia
                    component="img"
                    height="280"
                    image={Tomatoimage01}
                    alt="Tomato plants"
                  />
                </Card>
              </Grid>
            </Grid>
          </Container>

          {/* Upload + Result */}
          <Container maxWidth="lg" sx={{ pb: 6 }}>
            <Grid container spacing={3}>
              {/* Upload panel */}
              <Grid item xs={12} md={3}>
                <Paper
                  elevation={8}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    border: "1px solid rgba(255,255,255,0.5)",
                    background: "rgba(255,255,255,0.6)",
                    backdropFilter: "blur(8px)",
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={onDrop}
                >
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Upload Image
                  </Typography>
                  <Box
                    sx={{
                      mt: 1,
                      p: 3,
                      border: "2px dashed #cfd8dc",
                      borderRadius: 3,
                      textAlign: "center",
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "rgba(0,0,0,0.02)" },
                    }}
                    onClick={onPick}
                  >
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        style={{ maxWidth: "100%", borderRadius: 16 }}
                      />
                    ) : (
                      <>
                        <UploadIcon
                          sx={{ fontSize: 42, mb: 1, opacity: 0.8 }}
                        />
                        <Typography>
                          Drag &amp; drop an image here, or click to browse
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          PNG, JPG only
                        </Typography>
                      </>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => onFiles(e.target.files)}
                    />
                  </Box>

                  <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={classify}
                      disabled={!file || predicting}
                    >
                      {predicting ? "Classifying..." : "Classify"}
                    </Button>
                    <Button
                      startIcon={<RestartAlt />}
                      onClick={reset}
                      disabled={predicting}
                    >
                      Reset
                    </Button>
                  </Stack>

                  {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {error}
                    </Alert>
                  )}
                  {saving && (
                    <Alert
                      icon={<CheckCircle fontSize="inherit" />}
                      severity="info"
                      sx={{ mt: 2 }}
                    >
                      Saving to your history…
                    </Alert>
                  )}
                </Paper>
              </Grid>

              {/* Result panel */}
              <Grid item xs={12} md={3}>
                <Paper
                  elevation={8}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    border: "1px solid rgba(255,255,255,0.5)",
                    background: "rgba(255,255,255,0.6)",
                    backdropFilter: "blur(8px)",
                    minHeight: 260,
                  }}
                >
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Result
                  </Typography>

                  {!result ? (
                    <Typography color="text.secondary">
                      No prediction yet.
                    </Typography>
                  ) : (
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="h5" fontWeight={800}>
                          {result.disease.replaceAll("_", " ")}
                        </Typography>
                        <Chip label="saved" size="small" color="success" />
                      </Stack>

                      <Typography sx={{ mt: 2, mb: 1 }} color="text.secondary">
                        Confidence
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={confidencePct}
                      />
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {confidencePct}%
                      </Typography>

                      {result.description && (
                        <>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="subtitle1" fontWeight={700}>
                            About this disease
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {result.description}
                          </Typography>
                        </>
                      )}

                      {!!(
                        result.recommendations && result.recommendations.length
                      ) && (
                        <>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="subtitle1" fontWeight={700}>
                            Recommendations
                          </Typography>
                          <List dense sx={{ pt: 0 }}>
                            {result.recommendations.map((rec, i) => (
                              <ListItem key={i} sx={{ py: 0 }}>
                                <ListItemIcon sx={{ minWidth: 28 }}>
                                  <TaskAlt fontSize="small" />
                                </ListItemIcon>
                                <ListItemText
                                  primaryTypographyProps={{ variant: "body2" }}
                                  primary={rec}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </>
                      )}
                    </Box>
                  )}
                </Paper>
              </Grid>

              {/* Mini history */}
              <Grid item xs={12} md={3}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    border: "1px dashed #cfd8dc",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography fontWeight={700}>Recent Predictions</Typography>
                    <IconButton
                      size="small"
                      onClick={fetchHistory}
                      title="Refresh"
                    >
                      <RestartAlt fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Divider sx={{ my: 1.5 }} />
                  {!history.length ? (
                    <Typography variant="body2" color="text.secondary">
                      — none yet —
                    </Typography>
                  ) : (
                    <Stack spacing={1}>
                      {history.map((h) => (
                        <Stack
                          key={h.id}
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                          sx={{ fontSize: 14 }}
                        >
                          {h.imageDataUrl && (
                            <img
                              src={h.imageDataUrl}
                              alt="thumb"
                              width={36}
                              height={36}
                              style={{ borderRadius: 6, objectFit: "cover" }}
                            />
                          )}
                          <Chip
                            size="small"
                            label={Math.round((h.confidence || 0) * 100) + "%"}
                            variant="outlined"
                          />
                          <Typography sx={{ fontWeight: 600 }}>
                            {h.disease?.replaceAll("_", " ")}
                          </Typography>
                          <Typography color="text.secondary">
                            {h.createdAt?._seconds
                              ? new Date(
                                  h.createdAt._seconds * 1000
                                ).toLocaleString()
                              : ""}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </Container>
        </>
      )}
    </Box>
  );
}
