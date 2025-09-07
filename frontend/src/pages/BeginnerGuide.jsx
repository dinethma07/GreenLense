// src/pages/BeginnerGuide.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Stack,
  Typography,
  Avatar,
} from "@mui/material";
import {
  CheckCircleRounded,
  GrassRounded,
  ScienceRounded,
  WaterDropRounded,
  AutoGraphRounded,
  LocalFloristRounded,
  ShieldRounded,
  ShoppingBasketRounded,
  ArrowBack,
} from "@mui/icons-material";
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
} from "@mui/lab";
import { motion } from "framer-motion";

const steps = [
  {
    title: "Step 1: Choosing the Right Variety",
    icon: <ShoppingBasketRounded />,
    chip: "Start Smart",
    content:
      "Select a tomato variety that suits your local climate and soil. For beginners, pick disease-resistant varieties—they’re stronger and yield better even in less-than-perfect conditions.",
  },
  {
    title: "Step 2: Preparing the Land",
    icon: <GrassRounded />,
    chip: "Soil & Sun",
    content:
      "Choose a sunny spot with fertile, well-drained soil. Dig deeply and mix in compost or well-rotted manure. Aim for a slightly acidic pH (6.0–6.8).",
  },
  {
    title: "Step 3: Seed Selection and Planting",
    icon: <ScienceRounded />,
    chip: "Healthy Start",
    content:
      "Use certified, disease-free seeds. Sow in nursery trays/seedbeds and keep them moist. Transplant robust 4–6 week old seedlings with proper spacing for airflow and growth.",
  },
  {
    title: "Step 4: Watering",
    icon: <WaterDropRounded />,
    chip: "Right Amount",
    content:
      "Water regularly without overwatering. Target the base—not the leaves—to reduce disease. Early morning watering helps foliage dry during the day.",
  },
  {
    title: "Step 5: Staking and Pruning",
    icon: <AutoGraphRounded />,
    chip: "Support & Shape",
    content:
      "Use stakes, cages, or strings so branches/fruits don’t touch the ground. Remove yellow/diseased lower leaves and trim excess side shoots to improve health and yield.",
  },
  {
    title: "Step 6: Fertilizing",
    icon: <LocalFloristRounded />,
    chip: "Feed to Succeed",
    content:
      "Apply a balanced fertilizer at planting and continue feeding as plants grow. Tomatoes need potassium and calcium during flowering/fruiting. Compost tea or wood ash can help.",
  },
  {
    title: "Step 7: Best Practices for Disease Prevention",
    icon: <ShieldRounded />,
    chip: "Stay Proactive",
    content:
      "Rotate crops—avoid replanting tomatoes in the same soil yearly. Mulch to limit weeds and soil splash. Scout daily, remove infected parts quickly, and keep the field clean.",
  },
  {
    title: "Step 8: Harvesting",
    icon: <CheckCircleRounded />,
    chip: "Pick & Enjoy",
    content:
      "Harvest when fruits reach full color and feel firm. Handle gently and store in a cool, shaded place. Regular picking encourages more production.",
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: 0.06 * i, ease: "easeOut" },
  }),
};

export default function BeginnerGuide() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 600px at 0% 0%, rgba(76,175,80,0.08), transparent), radial-gradient(1000px 500px at 100% 100%, rgba(25,118,210,0.08), transparent), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)",
      }}
    >
      {/* Hero */}
      <Container maxWidth="lg" sx={{ pt: 4, pb: 2 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
            Back
          </Button>

          <Chip
            label="Beginner Mode"
            variant="outlined"
            color="success"
            sx={{ fontWeight: 600 }}
          />
        </Stack>

        <motion.div initial="hidden" animate="visible" variants={fadeIn}>
          <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>
            Beginner’s Guide to Growing Tomatoes
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 760 }}>
            Follow this simple, step-by-step path to start strong and harvest
            confidently. Each step highlights what matters most and why.
          </Typography>
        </motion.div>
      </Container>

      {/* Timeline */}
      <Container maxWidth="lg" sx={{ pb: 6 }}>
        <Timeline position="alternate">
          {steps.map((step, idx) => (
            <TimelineItem key={idx}>
              <TimelineOppositeContent
                sx={{ m: "auto 0", display: { xs: "none", md: "block" } }}
                variant="body2"
                color="text.secondary"
              >
                Step {idx + 1}
              </TimelineOppositeContent>

              <TimelineSeparator>
                <TimelineDot
                  variant="outlined"
                  color={idx === steps.length - 1 ? "success" : "primary"}
                  sx={{ p: 1.2, borderWidth: 2 }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "white",
                      width: 32,
                      height: 32,
                      color: "text.primary",
                      boxShadow: 1,
                    }}
                  >
                    {step.icon}
                  </Avatar>
                </TimelineDot>
                {idx < steps.length - 1 && <TimelineConnector />}
              </TimelineSeparator>

              <TimelineContent sx={{ py: 2, px: { xs: 0, md: 2 } }}>
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  custom={idx}
                  variants={fadeIn}
                >
                  <Paper
                    elevation={8}
                    sx={{
                      p: { xs: 2, sm: 3 },
                      borderRadius: 4,
                      border: "1px solid rgba(255,255,255,0.6)",
                      background: "rgba(255,255,255,0.75)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      justifyContent="space-between"
                      spacing={1.5}
                      sx={{ mb: 1 }}
                    >
                      <Typography variant="h6" fontWeight={800}>
                        {step.title}
                      </Typography>
                      <Chip label={step.chip} size="small" />
                    </Stack>

                    <Typography variant="body1" color="text.secondary">
                      {step.content}
                    </Typography>
                  </Paper>
                </motion.div>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>

        {/* CTA */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="flex-end"
          sx={{ mt: 2 }}
        >
          {/* <Button variant="outlined" onClick={() => navigate("/")}>
            Go to Home
          </Button> */}
          <Button
            variant="contained"
            onClick={() => navigate("/home")}
            sx={{ fontWeight: 700 }}
          >
            Try the Advanced Detector
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
