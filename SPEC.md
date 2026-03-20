# StrangerChat - SASS Application Specification

## 1. Project Overview

**Project Name:** StrangerChat  
**Type:** SASS Web Application (Software as a Service)  
**Core Functionality:** A platform that anonymously connects two strangers for text and video conversations in real-time.  
**Target Users:** People seeking casual conversations with new people, loners wanting to chat, curiosity seekers.

---

## 2. Technical Architecture

### Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Node.js + Express + Socket.io
- **Real-time:** Socket.io for signaling and text chat
- **Video:** WebRTC (simple-peer)
- **State Management:** React Context + useReducer

### System Flow
```
User A                    Server                    User B
  │                          │                        │
  │──── Join Queue ────────>│                        │
  │                          │──── Join Queue ──────>│
  │                          │                        │
  │<─── Match Found (B) ────│<─── Match Found (A) ───┤
  │                          │                        │
  │──── Socket Room ────────>│                        │
  │<─── Socket Room ─────────┤                        │
  │                          │                        │
  │──── WebRTC Signal ──────>│<─── WebRTC Signal ─────│
  │                          │                        │
  │<─── Direct P2P Video/Text Connection ────────────>│
  │                          │                        │
  │──── End Chat ──────────>│<─── End Chat ──────────│
```

---

## 3. UI/UX Specification

### Color Palette
- **Background Dark:** `#0a0a0f` (deep noir)
- **Background Card:** `#16161f` (elevated surface)
- **Primary Accent:** `#00d9ff` (electric cyan)
- **Secondary Accent:** `#ff3366` (hot pink)
- **Text Primary:** `#ffffff`
- **Text Secondary:** `#8888aa`
- **Success:** `#00ff88`
- **Border:** `#2a2a3a`

### Typography
- **Headings:** 'Syne', sans-serif (bold, distinctive)
- **Body:** 'DM Sans', sans-serif (clean, readable)
- **Monospace:** 'JetBrains Mono' (for IDs/codes)

### Layout Structure

#### Landing Page (`/`)
- Hero section with animated gradient background
- Tagline: "Talk to Strangers. Anonymously. Freely."
- Two prominent CTA buttons:
  - "Start Text Chat" (cyan glow)
  - "Start Video Chat" (pink glow)
- Features section (3 cards)
- Footer with minimal links

#### Chat Page (`/chat`)
- Full-screen dark interface
- **Header:** App logo + "End Chat" button
- **Video Section (Video mode):**
  - Local video (small, bottom-right corner, 180x120px)
  - Remote video (large, centered, fills available space)
  - Video controls: Mute, Camera Off, End Call
- **Text Chat Section:**
  - Message bubbles (sent: cyan, received: pink)
  - Input field with send button
  - Typing indicator
- **Connection Status Indicator**

#### Wait Page (`/wait`)
- Animated waiting screen
- spinner + "Finding a stranger..."
- "Estimated time: < 30 seconds"
- "Cancel" button

---

## 4. Feature Specification

### 4.1 Matchmaking System
- **Queue System:** FIFO queue for users waiting
- **Room Creation:** When 2 users are matched, create unique room ID
- **Reconnection Handling:** If user disconnects, partner notified
- **Timeout:** Max 5 minutes waiting, then show "No strangers available"

### 4.2 Text Chat
- Real-time messaging via Socket.io
- Message history visible during session
- "Stranger is typing..." indicator
- Auto-scroll to latest message
- Timestamp on hover

### 4.3 Video Chat
- WebRTC peer-to-peer connection
- Camera/microphone permissions request
- Toggle camera on/off
- Toggle microphone mute/unmute
- Local preview before connecting (optional)
- Connection quality indicator

### 4.4 Chat Controls
- **End Chat:** Disconnect and return to landing
- **Skip/Next:** End current chat and find new stranger (future enhancement)

### 4.5 Safety Features
- No personal info displayed (anonymous)
- Report button (logs to console for now)
- No recording allowed (warning message)

---

## 5. API Specification

### Socket Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `join-queue` | Client→Server | `{ type: 'text' \| 'video' }` | Join matchmaking |
| `leave-queue` | Client→Server | - | Leave queue |
| `match-found` | Server→Client | `{ roomId, partnerId }` | Match discovered |
| `chat-message` | Both | `{ message, sender }` | Send/receive text |
| `typing` | Both | `{ isTyping }` | Typing indicator |
| `webrtc-signal` | Both | `{ signal }` | WebRTC signaling |
| `user-disconnected` | Server→Client | - | Partner left |
| `end-chat` | Both | - | End conversation |

---

## 6. File Structure

```
stranger-chat/
├── SPEC.md
├── package.json
├── server/
│   ├── index.js          # Express + Socket.io server
│   └── matchmaking.js    # Queue logic
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── context/
│       │   └── ChatContext.jsx
│       ├── pages/
│       │   ├── Landing.jsx
│       │   ├── Wait.jsx
│       │   └── Chat.jsx
│       ├── components/
│       │   ├── VideoPlayer.jsx
│       │   ├── ChatBox.jsx
│       │   ├── ChatMessage.jsx
│       │   └── Button.jsx
│       └── hooks/
│           ├── useSocket.js
│           └── useWebRTC.js
```

---

## 7. Acceptance Criteria

### Landing Page
- [ ] Hero loads with animated gradient background
- [ ] Both CTAs are clickable and route correctly
- [ ] Features section displays 3 feature cards

### Queue/Wait
- [ ] Shows spinner animation
- [ ] Displays "Finding a stranger..." text
- [ ] Cancel button returns to landing

### Text Chat
- [ ] Messages send and receive in real-time
- [ ] Typing indicator shows when partner types
- [ ] Messages auto-scroll
- [ ] End chat button works

### Video Chat
- [ ] Camera permission requested
- [ ] Local video preview shows
- [ ] Remote video connects after WebRTC handshake
- [ ] Mute/unmute camera controls work
- [ ] End call disconnects properly

### General
- [ ] No console errors on page load
- [ ] Responsive on mobile (min 375px width)
- [ ] Dark theme consistent throughout

---

## 8. Running the Application

```bash
# Terminal 1 - Start server
cd stranger-chat/server
npm install
node index.js

# Terminal 2 - Start client
cd stranger-chat/client
npm install
npm run dev
```

Server runs on: `http://localhost:3001`  
Client runs on: `http://localhost:5173`