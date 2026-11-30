# Neon Math Stack - Game Design Document

## 1. Project Overview

Neon Math Stack is a single-file HTML5 web game that combines the stacking mechanics of Tetris, the elimination feel of Match-3, and fast mental arithmetic. The game uses a cyberpunk/neon visual style and emphasizes a fast-paced flow state experience.

## 2. Core Gameplay

### 2.1 Basic Rules

- **Grid**: 6 columns × 9 rows.
- **Blocks**: Blocks containing numbers 1–9 are generated from the top and fall under gravity.
- **Lose condition**: If any column is stacked to the top (row 1), the game ends.
- **Controls**: Click to select a block, then click an adjacent block (up/down/left/right) to interact.

### 2.2 Elimination Mechanic

- **Multi-target system**: The top of the screen displays 5 target numbers simultaneously.
- **Automatic calculation**: When the player selects two adjacent blocks (A, B), the system automatically computes:
  - A + B
  - |A - B| (absolute value)
  - A × B
  - A ÷ B (only when evenly divisible)
- **Judgment**: If any result equals any target number at the top, the elimination is successful.
- **Rewards**:
  - Eliminated blocks are removed and blocks above fall to fill the gap.
  - Score is awarded (with a bonus for multiplication/division or large numbers).
  - The matched target is removed and a new target is added after a brief cooldown.

### 2.3 Time Crisis System

- **Independent countdown**: Each target number has its own 15-second life bar.
- **Visual alert**: When less than 30% time remains, the number turns red and shakes violently, and red pulses appear on the screen edges.
- **Penalty**: If a target expires without being cleared, it disappears and the player loses 100 points.

## 3. Core Algorithms

To enhance playability and fairness, we implement several intelligent algorithms:

### 3.1 Solvability Guarantee

- **Generation logic**: The system does not randomly generate target numbers.
- **Full board scan**: Each time a target is generated, the algorithm scans all adjacent block pairs on the current board and computes a pool of all feasible results.
- **Random selection**: A target is randomly drawn from the feasible pool, guaranteeing that every on-screen task is always solvable at the moment of generation.

### 3.2 Smart Spawning System 5.0

Block drops are no longer purely random but are designed to assist the player:

- **Reverse fill**: The system scans current targets, calculates what numbers are "missing," and prioritizes dropping those "solutions."
- **Empty column optimization**: If a column is detected as empty, the system prioritizes numbers that can eliminate adjacent bottom blocks, or forces a fill to prevent an unbalanced "tall-on-one-side, empty-on-the-other" layout.
- **Height balancing**: Among multiple valid landing positions, it prefers the shortest column to keep the board level.

### 3.3 Dynamic Pacing Control

Game speed adapts in real time based on player behavior:

- **Score-driven**: As the total score increases, the baseline block drop speed increases.
- **Frenzy mode**: When the player clears blocks rapidly in succession (interval < 1.5s), the game accelerates, amplifying the excitement.
- **Recovery mode**: When the player thinks for a long time (no action > 4s), the game slows slightly (but no lower than the current difficulty floor), giving a moment to breathe.

## 4. Visual and Interaction Design

- **Color scheme**: Dark background (#050510) paired with high-saturation neon colors (blue, pink, green, yellow).
- **UI layout**:
  - Top: score, 5 target slots, next-block countdown bar.
  - Center: main game grid.
- **Animation details**:
  - Particle explosion effect when blocks are cleared.
  - Fade-in animation when a target number refreshes.
  - Screen red glow and shake in critical state.
  - Perfect centering of text and blocks.

## 5. Tech Stack

- **HTML5 / CSS3**: Layout and styles.
- **Tailwind CSS (CDN)**: Rapid style building.
- **Vanilla JavaScript (ES6+)**: All game logic, algorithms, and DOM manipulation.
- **Single File Component**: All code is integrated in a single index.html for easy deployment and sharing.
