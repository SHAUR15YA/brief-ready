# BriefReady

**Turning vague client requests into verified project briefs — No Silent Assumptions.**

🔗 **Live Demo:** https://briefready-eta-rosy.vercel.app/
👤 **Developer:** Shaurya Pratap Singh (Solo Participant)  
🏆 **Event:** MeetAndHack — Round 2 Submission

## The Problem
Informal client requests from WhatsApp, email, or DMs often hide missing scope, deadlines, content ownership, and definitions of done. Typical AI brief generators polish vague text into confident-sounding specs by guessing unstated details, which leads to misaligned expectations and rework.

## How BriefReady Works ("Extract & Verify")
BriefReady uses a two-layer pipeline so the AI reads while plain code verifies:

1. **AI Reads (Structured Extraction):** Server-side Gemini API parses a raw client message into strict JSON across **Confirmed**, **Unclear**, **Missing**, and prioritized client questions.
2. **Code Verifies (Deterministic Guardrail):** Backend code checks every quoted phrase word-for-word against the original input (downgrading mismatches to **Unclear**) and scans a built-in vague-word dictionary (e.g., *"modern"*, *"simple"*, *"ASAP"*, *"quickly"*, *"flexible"*).

If the AI API fails or times out, BriefReady switches to an **Offline Rule-Based Fallback Mode** so vague-word scanning and starter `[TBC]` brief/question generation remain usable.

## Key Features
- **Split-Screen Review & Highlight Sync:** Original message highlighted on the left (teal = confirmed quote, amber = vague term) synced with the structured gap review on the right.
- **4 Project-Type Presets:** Tailored checklists for Website, Mobile App, UI/Design, and General requests.
- **7-Dimension Readiness Tracker:** Covers Scope, Features, Content/Assets, Deadline, Budget/Constraints, Approvals, and Definition of Done.
- **Manual Overrides & Notes:** Reclassify any Confirmed, Unclear, or Missing item and add builder notes before sharing.
- **Editable Brief & Deliverables Checklist:** Populates confirmed facts only and stamps unresolved gaps as `[TBC]` (To be confirmed), with copy and `.md` / `.txt` export.
- **Prioritized Client Questions:** Ranks follow-up questions High / Medium / Low with inline editing and WhatsApp/Email copy formatting.
- **Zero-Friction Start:** 3 built-in sample requests, no login, no external integrations, and browser `localStorage` draft persistence.

## Tech Stack & Architecture
- **Build & Hosting:** Git, GitHub and Vercel and google AI Studio (https://briefready-eta-rosy.vercel.app/)
- **AI Engine:** Google Gemini API (server-side calls, structured JSON output)
- **Verification Layer:** Exact-quote substring matcher, vague-word scanner, and rule-based offline fallback
- **Persistence & Export:** Browser `localStorage` and client-side Blob downloads (`.md` / `.txt`)

## Privacy, Security & Limitations
- **Privacy by design:** No accounts, no server-side database, and no external workspace integrations.
- **API & UI safety:** Gemini API key is kept in server-side environment variables only (never committed to GitHub or exposed in the browser); user input is escaped before rendering to prevent XSS.
- **Current limitations:** Single-message text input only (no attachments or multi-email threads yet); heuristic vague-word list can miss niche jargon; drafts should be reviewed by a human before sending to clients.

## Roadmap
- **Near-Term:** Branded PDF brief export, custom vague-word lists, Hindi/Hinglish + English support.
- **Mid-Term:** Shareable read-only client sign-off links, revision diffs, multi-message parsing.
- **Long-Term:** Optional opt-in integrations (Email, Slack, Notion, Trello) and small-team workspaces.

## Disclosures
Built solo using Google AI Studio and the Gemini API. No fabricated user metrics, surveys, or team members.
