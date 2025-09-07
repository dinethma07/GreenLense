// src/utils/chatApi.js
import API from "./api";

export async function sendChat(message, sessionId) {
  const { data } = await API.post("/chat", { message, sessionId });
  return data; // { reply, suggestions, sessionId, timestamp }
}
