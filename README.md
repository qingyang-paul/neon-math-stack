<div align="center">

# ⚡ Neon Math Stack

**Tetris Stacking × Match-3 Flow × Fast Mental Arithmetic**  
*A Cyberpunk HTML5 Puzzle Game Built with Vibe Coding*

[![Award](https://img.shields.io/badge/🏆%20Vibe%20Coding-Award%20Winner-f59e0b?style=for-the-badge)](#)
[![Tech](https://img.shields.io/badge/Vanilla-ES6%2B%20Modules-00d2d3?style=for-the-badge&logo=javascript&logoColor=000)](#v2-architecture)
[![UI](https://img.shields.io/badge/Style-Cyberpunk%20Neon-ff00ff?style=for-the-badge)](#core-highlights)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Dependencies-1dd1a1?style=for-the-badge)](#quick-start)

[Core Highlights](#core-highlights) · [How to Play](#how-to-play) · [Smart Algorithms](#smart-algorithms) · [V2 Architecture](#v2-architecture) · [Quick Start](#quick-start)

</div>

---

## 🎯 Overview

**Neon Math Stack** fuses the spatial tension of **Tetris**, the tactile satisfaction of **Match-3**, and rapid **mental arithmetic** into a high-energy cyberpunk flow-state web game. Originally prototyped as a single-file Vibe Coding entry and refactored into a clean **event-driven ES6+ modular engine (V2)**, it runs natively in any modern browser with zero build tools or external runtime dependencies.

---

## ✨ Core Highlights

- **Flow-State Hybrid Loop**: Match any two adjacent blocks (`1–9`) on a `6 × 9` gravity grid whose `+`, `|−|`, `×`, or exact `÷` equals one of **5 live target numbers**.
- **100% Solvability Guarantee**: Every newly spawned target is sampled from a real-time full-board feasibility scan — eliminating frustrating, unsolvable boards.
- **Smart Spawning System 5.0**: Drops are intelligently assisted via reverse-solution filling, empty-column protection, and shortest-column height balancing.
- **Adaptive Pacing & Time Crisis**: Dynamically accelerates in **Frenzy Mode** (`<1.5s` combos) and eases in **Recovery Mode** (`>4s` pauses), paired with 15-second per-target countdown bars, red-alert screen shake, and particle FX.

---

## 🕹️ How to Play

| Mechanic | Rule |
| :--- | :--- |
| **Grid & Controls** | `6 × 9` board · Click a block, then click an adjacent block (up / down / left / right) to combine. |
| **Auto-Math Match** | Automatically evaluates `A + B`, `\|A − B\|`, `A × B`, and `A ÷ B` (if divisible) against all **5 active targets**. |
| **Time Crisis** | Each target has a **15s countdown**; under 30% time triggers red pulse & shake; expiring costs **`-100 pts`**. |
| **Game Over** | Blocks fall under gravity — if any column stacks to the top row, the run ends. |

---

## 🧠 Smart Algorithms

1. **Feasibility-Guaranteed Target Generator (`TargetSystem`)**: Scans all orthogonal adjacent pairs on the live grid and samples only from provably solvable outcomes.
2. **Assistive Drop Engine (`SpawningSystem`)**: Computes missing operands for active targets and prioritizes dropping helpful numbers into low or empty columns to keep the board balanced and exciting.
3. **Dynamic Flow Controller (`GameLoop` / `SpawningSystem`)**: Continuously tunes drop velocity based on score progression, rapid clear streaks (*Frenzy*), and hesitation intervals (*Recovery*).

---

## 🏗️ V2 Architecture

Refactored from the original 899-line single-file prototype (`prototype/demo.html`) into a decoupled **Event-Driven Modular Engine** (`neon-math-stack-v2/`):

```mermaid
flowchart LR
    IN["InputManager<br/>Click / Adjacent Select"] --> EB(("EventBus"))
    GL["GameLoop<br/>requestAnimationFrame"] --> SYS

    subgraph SYS["Systems (Pure Logic)"]
        direction TB
        MS["MatchSystem<br/>+ |−| × ÷ & Gravity"]
        TS["TargetSystem<br/>Full-Board Solvability"]
        SS["SpawningSystem<br/>Smart Drop 5.0 & Pacing"]
    end

    subgraph STATE["State"]
        direction TB
        GD["GridData (6×9)"]
        SD["ScoreData & Targets"]
    end

    subgraph VIEW["View & FX"]
        direction TB
        GV["GridView"]
        HV["HUDView & Timers"]
        FX["FXSystem (Particles / Shake)"]
    end

    EB <--> SYS
    SYS <--> STATE
    EB --> VIEW
    STATE --> VIEW
```

---

## 📂 Repository Structure

```text
├── neon-math-stack-v2/    # V2 Modular ES6+ Game Engine (Core / State / Systems / View)
├── prototype/             # V1 Single-File HTML5 Prototype (instant double-click play)
├── scripts/               # Vibe Coding project scaffolding scripts
└── docs/                  # Full Game Design Document (game-design-doc.md)
```

---

## 🚀 Quick Start

### Option 1 · Play V2 Modular Engine (Recommended)

Serve the `neon-math-stack-v2/` folder with any local static server (required for ES6 modules):

```bash
cd neon-math-stack-v2
python3 -m http.server 8080
# Open http://localhost:8080 in your browser
```

### Option 2 · Instant Play (V1 Single-File Prototype)

Zero server needed — open [`prototype/demo.html`](prototype/demo.html) directly in your browser.
