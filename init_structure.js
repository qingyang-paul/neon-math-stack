const fs = require('fs');
const path = require('path');

// Project root directory name
const ROOT_DIR = 'neon-math-stack-v2';

// File structure definition
// key is the file path, value is the initial file content
const fileStructure = {
    // === Root directory ===
    'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Neon Math Stack V2</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="./css/style.css">
</head>
<body class="bg-gray-900 text-white overflow-hidden">
    <div id="app">
        <!-- Game container -->
        <div id="hud-layer"></div>
        <div id="game-layer"></div>
        <div id="fx-layer"></div>
    </div>
    
    <!-- Entry file -->
    <script type="module" src="./src/main.js"></script>
</body>
</html>`,

    'css/style.css': `/* Global styles and custom animations */
body {
    font-family: 'Roboto Mono', monospace;
    touch-action: none;
}
/* Add your neon effect styles here */
`,

    // === Source code - entry point and configuration ===
    'src/main.js': `import { GameLoop } from './core/GameLoop.js';
import { GridData } from './state/GridData.js';
import { GridView } from './view/GridView.js';

/**
 * Game entry file
 * Responsible for initializing all modules and starting the game loop
 */
class Game {
    constructor() {
        this.init();
    }

    init() {
        console.log("Neon Math Stack System Initializing...");
        // 1. Initialize data layer
        // 2. Initialize view layer
        // 3. Initialize input listeners
        // 4. Start loop
    }
}

new Game();
`,

    'src/config.js': `/**
 * Game constant configuration
 */
export const CONFIG = {
    COLS: 6,
    ROWS: 9,
    CELL_SIZE: 55,
    GAP: 4,
    SPAWN_INTERVAL_START: 2000,
    COLORS: {
        1: '#ff4d4d', 
        2: '#ff9f43', 
        // ...
    }
};
`,

    'src/utils.js': `/**
 * General utility functions
 */
export const Utils = {
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
};
`,

    // === Core engine ===
    'src/core/GameLoop.js': `/**
 * Main game loop
 * Responsible for calculating DeltaTime and driving each System
 */
export class GameLoop {
    constructor(updateFn) {
        this.updateFn = updateFn;
        this.lastTime = 0;
        this.isRunning = false;
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    loop(timestamp) {
        if (!this.isRunning) return;
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.updateFn(dt);
        
        requestAnimationFrame(this.loop.bind(this));
    }
}
`,

    'src/core/Input.js': `/**
 * Input manager
 * Handles click/touch events and converts them to game coordinates
 */
export class InputManager {
    constructor(gridElement) {
        this.el = gridElement;
        this.bindEvents();
    }

    bindEvents() {
        // ... click, touchstart ...
    }
}
`,

    'src/core/EventBus.js': `/**
 * Simple event bus (Pub/Sub)
 * Used to decouple the logic layer from the view layer
 */
export class EventBus {
    constructor() {
        this.listeners = {};
    }

    on(event, callback) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(callback);
    }

    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(cb => cb(data));
        }
    }
}
`,

    // === Data layer (Model) ===
    'src/state/GridData.js': `/**
 * Grid data model
 * Pure data, no DOM
 */
export class GridData {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    }

    getCell(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
        return this.grid[r][c];
    }

    setCell(r, c, value) {
        this.grid[r][c] = value;
    }
    
    // Remove holes, handle gravity data
    applyGravityLogic() {
        // ...
    }
}
`,

    'src/state/ScoreData.js': `/**
 * Global game state
 * Score, target list, game state
 */
export class ScoreData {
    constructor() {
        this.score = 0;
        this.targets = []; // { id, val, timer }
        this.isGameOver = false;
    }
    
    addScore(val) {
        this.score += val;
    }
}
`,

    // === Logic layer (Systems) ===
    'src/systems/SpawningSystem.js': `/**
 * Block spawning system
 * Contains: smart spawning algorithm, empty column detection, height balancing
 */
export class SpawningSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    update(dt) {
        // Check if a new block needs to be spawned
    }

    spawn() {
        // Execute smart spawning logic
    }
}
`,

    'src/systems/MatchSystem.js': `/**
 * Match and clear system
 * Contains: arithmetic operation checks, clear validation
 */
export class MatchSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    // Attempt to match two coordinates
    attemptMatch(pos1, pos2) {
        // ...
        return isMatched;
    }
}
`,

    'src/systems/TargetSystem.js': `/**
 * Target management system
 * Contains: target countdown updates, solvability validation algorithm
 */
export class TargetSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    update(dt) {
        // Update timers for all targets
        // Remove expired targets
    }

    // Core algorithm: scan full board to generate feasible solutions
    generateFeasibleTarget() {
        // ...
    }
}
`,

    // === View layer (View) ===
    'src/view/GridView.js': `/**
 * Grid renderer
 * Responsible for block DOM creation and position updates
 */
export class GridView {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.blockMap = new Map(); // id -> domElement
    }

    render(gridData) {
        // Update DOM based on data diff
    }
    
    createBlock(blockData) {
        // ...
    }
}
`,

    'src/view/HUDView.js': `/**
 * UI renderer (Head-Up Display)
 * Score, target bar, progress bar
 */
export class HUDView {
    updateScore(score) {
        // ...
    }

    updateTargets(targets) {
        // Render 5 target slots and countdown bars
    }
}
`,

    'src/view/FX.js': `/**
 * Effects system
 * Particle explosions, screen shake, floating text
 */
export class FXSystem {
    playExplosion(x, y, color) {
        // ...
    }

    showFloatingText(x, y, text) {
        // ...
    }
    
    triggerScreenShake() {
        // ...
    }
}
`,
    
    // Asset directory placeholder
    'assets/.gitkeep': ''
};

// === Script execution logic ===

console.log(`🚀 Initializing project: ${ROOT_DIR}...`);

// 1. Create root directory
if (!fs.existsSync(ROOT_DIR)) {
    fs.mkdirSync(ROOT_DIR);
} else {
    console.log(`⚠️ Directory ${ROOT_DIR} already exists, creating/overwriting files...`);
}

// 2. Iterate and create files
Object.entries(fileStructure).forEach(([filePath, content]) => {
    const fullPath = path.join(ROOT_DIR, filePath);
    const dirName = path.dirname(fullPath);

    // Ensure directory exists
    if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
    }

    // Write file
    fs.writeFileSync(fullPath, content);
    console.log(`✅ Created: ${filePath}`);
});

console.log(`
🎉 Project structure initialized!
---------------------------------------
📂 Location: ./${ROOT_DIR}
👉 Next steps:
   1. cd ${ROOT_DIR}
   2. Start a local server (e.g. Live Server)
   3. Begin migrating logic into each module
---------------------------------------
`);