# chatbot.py
import re
from datetime import datetime

FAQ = [
    (re.compile(r'\b(hi|hello|hey)\b', re.I), "Hi! 👋 I’m GreenLens Assistant. I can help you analyze tomato leaves, explain Beginner Mode, or troubleshoot uploads."),
    (re.compile(r'\b(beginner|guide|how to start)\b', re.I), "Open Beginner Mode to learn step-by-step: choosing variety, land prep, spacing, watering, and disease prevention."),
    (re.compile(r'\b(upload|analy(s|z)e|advanced|leaf|image)\b', re.I), "Use Advanced Mode → upload or capture a clear leaf photo (single leaf, good lighting). I’ll predict the disease and give tips."),
    (re.compile(r'\b(login|register|account)\b', re.I), "You can register or log in from the top-right account menu. If you forgot a password, use ‘Forgot Password’."),
    (re.compile(r'\b(disease|blight|leaf spot|curl|mosaic)\b', re.I), "I can explain common tomato diseases and prevention. Try asking: “What is Early Blight prevention?”"),
    (re.compile(r'\b(contact|support|help)\b', re.I), "Tell me what went wrong (error message, screenshot). I’ll try to fix or escalate to the team.")
]

SUGGESTIONS = [
    "How do I use Advanced Mode?",
    "Show Beginner steps.",
    "Tips to prevent Early Blight.",
    "Why did my upload fail?",
]

def rule_reply(user_msg: str):
    for pattern, answer in FAQ:
        if pattern.search(user_msg or ""):
            return answer, SUGGESTIONS
    return ("I didn’t catch that fully. You can ask about Beginner Mode, "
            "uploading leaves, or specific tomato diseases. "
            "Try “How do I use Advanced Mode?”"), SUGGESTIONS

def build_message(user_msg: str, session_id: str | None):
    reply, suggestions = rule_reply(user_msg)
    return {
        "reply": reply,
        "suggestions": suggestions,
        "sessionId": session_id,
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }


