// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import BeginnerGuide from "./pages/BeginnerGuide";
import ChatWidget from "./pages/ChatWidget";

export default function App() {
  return (
    <>
    <ChatWidget />
    <Routes>
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/home" element={<Home />} />
      <Route path="/dashboard" element={<AdminDashboard />} />
     <Route path="/beginner-guide" element={<BeginnerGuide />} />
      <Route path="*" element={<div style={{ padding: 24 }}>Not Found</div>} />
    </Routes>
    </>
  );
}
