<div align="center">

<img src="./assets/srm-badge.svg" alt="SRM-StepUp Logo" width="110" />

# SRM-StepUp

**Semester-wise Exam Prep Studio for SRMIST**

[![Stack](https://img.shields.io/badge/Frontend-React_%2B_Vite_%2B_Tailwind-18181b?style=flat-square)](./frontend)
[![Backend](https://img.shields.io/badge/Backend-Node_%2B_Express-27272a?style=flat-square)](./backend)
[![DSA Kit](https://img.shields.io/badge/21CSC201J_DSA-55_Topics_%E2%80%A2_5_Mocks-18181b?style=flat-square)](#whats-inside)

<br />

<img src="./assets/srm-stepup-banner.svg" alt="SRM-StepUp Animated Banner" width="100%" />

</div>

---

## Why SRM-StepUp?

Built for last-minute revision and structured semester prep without guessing what actually repeats in SRM end-semester exams:

- **Semester-Wise Subject Hub** — Browse subjects across Semesters 1, 3, 4, 5, and 7 and jump straight into ready kits.
- **21CSC201J (DSA) Kit Ready Out of the Box** — Built from 9 real SRM end-sem papers (`May 2023` through `Jun 2026`).
- **Priority Order (All 5 Units)** — Don't want to study unit by unit? Follow all topics ranked `#1` to `#21` globally by paper frequency and mark weightage, with direct links to each topic's exact notes and PYQs.
- **Complete 55-Topic Unit Notes** — Every single syllabus topic across Units 1–5 with *In Simple Words* intuition boxes, comparison tables, copyable C implementations, and exam tips.
- **Last-Minute Rescue (`4★–5★`)** — Filtered panic-prep mode pairing top-repeat topics with beginner-friendly 8-mark and 15-mark worked answers.
- **Timed 20-MCQ OMR Simulator** — 40-minute full-syllabus mode (4 MCQs per unit) or unit-wise drills with instant scoring and step-by-step explanations.
- **Flashcards & Printable Cheatsheet** — Keyboard-friendly flip cards + one-page print-to-PDF night-before summary.
- **ENDGAME Mock Papers (`Sets A–E`)** — 5 full 75-mark / 3-hour papers (`20 MCQs + 5 × 8M either/or + 1 × 15M either/or`) with source paper/`NEW` badges and complete answer keys.
- **Try Yourself C Playground & Pseudocode Mode** — Every C code block has a plain-English **Pseudocode** toggle (for students who struggle to memorize C syntax) plus a **Try Yourself** full-screen LeetCode-style editor (`CodeMirror`) with hidden hints, hidden solutions, concept-lock MCQs, and real C compilation/test grading.
- **Progress Persistence** — Topic checkboxes, flashcard mastery, and mock scores save automatically to local `backend/data/progress.json`.

---

## Quick Start (Localhost)

### Option 1 — Full Prerequisites Setup (Recommended First Time on Windows)
Double-click **`setup-prerequisites.bat`** first (or whenever setting up a fresh PC):
- Automatically checks and installs **Node.js LTS** (via `winget` or the official Node.js `.msi` installer) if missing.
- Installs all **`npm` dependencies** (`root`, `backend/`, and `frontend/`).
- Installs **MinGW-w64 GCC** (`BrechtSanders.WinLibs.POSIX.UCRT`) if available so C code in **Try Yourself** can also run offline.

### Option 2 — One-Click Windows Launch (`start-kit.bat`)
1. Clone or download the repository:
   ```bash
   git clone https://github.com/itsprem404/SRM-StepUp.git
   cd SRM-StepUp
   ```
2. Double-click **`start-kit.bat`**.  
   If Node.js or `node_modules` are missing, `start-kit.bat` automatically runs the first-time prerequisite installer (`setup-prerequisites.bat --from-start`), starts the Express API (`http://localhost:4000`) and Vite frontend (`http://localhost:5173`), and opens your browser.

### Option 3 — Terminal (Windows / macOS / Linux)
```bash
git clone https://github.com/itsprem404/SRM-StepUp.git
cd SRM-StepUp

npm install
npm --prefix backend install
npm --prefix frontend install

npm run dev
```
Then open **`http://localhost:5173`**.

### Note on Windows Antivirus & C Runner
When running **Try Yourself** locally, Windows Defender Real-Time Protection / Smart App Control briefly scans newly compiled `.exe` files written in `%TEMP%`, which can momentarily lock the executable (`spawn UNKNOWN`). SRM-StepUp automatically detects this lock and switches your session seamlessly to the open-source **Wandbox Online GCC** sandbox (`wandbox.org`) with zero manual setup needed.

---

## Project Structure

```text
SRM-StepUp/
├── assets/                    # Animated SRM logo & banner SVGs
├── backend/
│   ├── data/                  # Verified syllabus, 55-topic notes, PYQs, flashcards, cheatsheet, codeLabs, ENDGAME sets
│   ├── extractors/            # PDF / PPTX / DOCX resource scanner
│   ├── runner/                # Local GCC + Wandbox Online C compiler runner
│   └── server.js              # Express REST API (port 4000)
├── frontend/
│   └── src/components/        # Study views, CodeBlock, CodePlaygroundModal, SubjectsHome
├── package.json               # Concurrent API + Web dev scripts
├── setup-prerequisites.bat    # Standalone Windows installer for Node.js, npm deps & GCC
└── start-kit.bat              # Auto-bootstrapping one-click Windows launcher
```

---

## Adding More Subjects (OS, COA, CN, FLA, etc.)

Heavy raw PDFs and textbooks are excluded from Git by default. To extract and build a kit for another semester subject locally:
1. Place that subject's folder (with `Syllabus.pdf`, `PYQ/`, `Unit 1..5/` slides/notes) inside the repo root (e.g. `Operating Systems/`).
2. Run `npm run extract` or update the extractor + `backend/data/subjects.json` entry so it switches from **Awaiting Files** to **Ready**.
