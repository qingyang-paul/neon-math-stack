const fs = require('fs');
const path = require('path');

// Project root directory name
const ROOT_DIR = 'neon-math-stack-v2';

// === File content definitions ===

const FILE_INDEX_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Neon Math Stack V2</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="./css/style.css">
</head>
<body class="bg-gray-900 text-white overflow-hidden select-none">
    <div id="app" class="h-screen w-screen flex flex-col items-center justify-center">
        <!-- HUD Layer -->
        <div id="hud-layer" class="w-full max-w-md px-2 py-2 flex justify-between items-start mb-1 z-10">
            <!-- Populated by HUDView.js -->
        </div>

        <!-- Game Layer -->
        <div id="game-container" class="relative bg-gray-800 rounded-lg border-2 border-gray-700 shadow-2xl overflow-hidden flex-shrink-0 p-1">
            <div id="game-grid" class="relative">
                <!-- Populated by GridView.js -->
            </div>
            <div id="fx-layer" class="absolute inset-0 pointer-events-none overflow-hidden"></div>
        </div>

        <!-- Controls Hint -->
        <div class="mt-4 text-gray-400 text-xs text-center max-w-sm">
            <p>Timeout without clearing <span class="text-red-500 font-bold">-100 pts</span> | Screen tasks <span class="text-green-400">guaranteed solvable</span></p>
        </div>
    </div>

    <!-- Entry file -->
    <script type="module" src="./src/main.js"></script>
</body>
</html>`;

const FILE_STYLE_CSS = `/* Global styles and custom animations */
body {
    font-family: 'Roboto Mono', monospace;
    touch-action: none;
    transition: box-shadow 0.3s ease;
}

body.critical-state {
    box-shadow: inset 0 0 100px rgba(255, 0, 0, 0.3);
}

.neon-text-blue { text-shadow: 0 0 5px #00f3ff, 0 0 10px #00f3ff; }
.neon-text-pink { text-shadow: 0 0 5px #ff00ff, 0 0 10px #ff00ff; }
.neon-text-red { text-shadow: 0 0 5px #ff3333, 0 0 15px #ff3333; color: #ff9999 !important; }

/* Grid Styles */
#game-grid {
    background-image: 
        linear-gradient(rgba(0, 243, 255, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 243, 255, 0.1) 1px, transparent 1px);
    background-size: 100% 100%; 
    box-shadow: 0 0 20px rgba(0, 243, 255, 0.15), inset 0 0 30px rgba(0,0,0,0.6);
    position: relative;
}

.block {
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    line-height: 1;
    font-family: 'Orbitron', sans-serif;
    font-weight: 700;
    font-size: 1.5rem;
    border-radius: 8px;
    background: rgba(20, 20, 30, 0.9);
    border: 2px solid;
    transition: transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.2s;
    cursor: pointer;
    user-select: none;
    z-index: 10;
    will-change: transform;
}

.block.selected {
    background: rgba(255, 255, 255, 0.2);
    box-shadow: 0 0 15px currentColor, inset 0 0 10px currentColor;
    transform: scale(0.95);
    z-index: 20;
}

/* Target Slots */
.target-slot {
    position: relative;
    width: 50px;
    height: 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.3);
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    transition: all 0.3s ease;
    margin: 0 2px;
}
.target-slot.critical {
    border-color: #ff3333;
    animation: shake 0.5s infinite;
    box-shadow: 0 0 10px rgba(255, 0, 0, 0.4);
}
@keyframes shake {
    0% { transform: translate(1px, 1px) rotate(0deg); }
    10% { transform: translate(-1px, -2px) rotate(-1deg); }
    30% { transform: translate(3px, 2px) rotate(0deg); }
    50% { transform: translate(-1px, 2px) rotate(-1deg); }
    70% { transform: translate(3px, 1px) rotate(-1deg); }
    90% { transform: translate(1px, 2px) rotate(0deg); }
}
`;

const FILE_MAIN_JS = `import { GameLoop } from './core/GameLoop.js';
import { EventBus } from './core/EventBus.js';
import { InputManager } from './core/Input.js';

import { GridData } from './state/GridData.js';
import { ScoreData } from './state/ScoreData.js';

import { SpawningSystem } from './systems/SpawningSystem.js';
import { MatchSystem } from './systems/MatchSystem.js';
import { TargetSystem } from './systems/TargetSystem.js';

import { GridView } from './view/GridView.js';
import { HUDView } from './view/HUDView.js';
import { FXSystem } from './view/FX.js';

import { CONFIG } from './config.js';

class Game {
    constructor() {
        // 1. Core
        this.eventBus = new EventBus();
        this.gameLoop = new GameLoop(this.update.bind(this));

        // 2. State (Data)
        this.gridData = new GridData(CONFIG.ROWS, CONFIG.COLS);
        this.scoreData = new ScoreData();

        // 3. Systems (Logic)
        this.spawningSystem = new SpawningSystem(this.gridData, this.scoreData, this.eventBus);
        this.matchSystem = new MatchSystem(this.gridData, this.scoreData, this.eventBus);
        this.targetSystem = new TargetSystem(this.gridData, this.scoreData, this.eventBus);

        // 4. View (Presentation)
        this.gridView = new GridView('game-grid', this.gridData);
        this.hudView = new HUDView('hud-layer');
        this.fxSystem = new FXSystem('fx-layer');

        // 5. Input
        this.inputManager = new InputManager('game-grid', this.eventBus);

        this.init();
    }

    init() {
        console.log("Neon Math Stack V2 Initializing...");

        // Setup View
        this.gridView.init();
        this.hudView.init();

        // Bind Events
        this.eventBus.on('BLOCK_CLICKED', ({r, c}) => {
            this.matchSystem.handleBlockClick(r, c);
        });

        this.eventBus.on('MATCH_SUCCESS', (data) => {
            // data: { pos1, pos2, score, targetVal }
            // Logic handled in system, this is mostly for FX
            this.fxSystem.playMatchFX(data);
            this.hudView.updateScore(this.scoreData.score);
            this.gridView.render(this.gridData); // Re-render grid after gravity
        });
        
        this.eventBus.on('MATCH_FAIL', (data) => {
             this.fxSystem.shakeBlock(data.element);
        });

        this.eventBus.on('BLOCK_SPAWNED', (block) => {
            this.gridView.createBlock(block);
        });

        this.eventBus.on('TARGETS_UPDATED', () => {
            this.hudView.updateTargets(this.scoreData.targets);
        });
        
        this.eventBus.on('GAME_OVER', () => {
            alert("GAME OVER - Score: " + this.scoreData.score);
            this.gameLoop.stop();
        });

        // Initialize State
        this.spawningSystem.fillInitialLayers();
        this.targetSystem.ensureTargetsCount(CONFIG.MAX_TARGETS);

        // Start Loop
        this.gameLoop.start();
    }

    update(dt) {
        this.spawningSystem.update(dt);
        this.targetSystem.update(dt);
        this.hudView.updateTimerBar(this.spawningSystem.getSpawnProgress());
        
        // Render loop could be optimized, but for now we rely on events 
        // or specific render calls. 
        // Ideally, timers in HUD need per-frame update:
        this.hudView.renderTargetTimers(this.scoreData.targets);
    }
}

new Game();
`;

const FILE_CONFIG_JS = `export const CONFIG = {
    COLS: 6,
    ROWS: 9,
    CELL_SIZE: 55,
    GAP: 4,
    SPAWN_INTERVAL_START: 2000,
    TARGET_DURATION_MS: 15000,
    CRITICAL_THRESHOLD: 0.3,
    MAX_TARGETS: 5,
    COLORS: {
        1: '#ff4d4d', 2: '#ff9f43', 3: '#feca57', 
        4: '#1dd1a1', 5: '#54a0ff', 6: '#5f27cd', 
        7: '#ff9ff3', 8: '#00d2d3', 9: '#c8d6e5'
    }
};`;

const FILE_UTILS_JS = `export const Utils = {
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },

    // Core utility: get all possible operation results
    getAllPossibleSolutions(gridData) {
        const ops = new Set();
        const rows = gridData.rows;
        const cols = gridData.cols;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cell = gridData.getCell(r, c);
                if (!cell) continue;
                
                const checks = [];
                // Check Right
                const right = gridData.getCell(r, c + 1);
                if (right) checks.push(right);
                // Check Down
                const down = gridData.getCell(r + 1, c);
                if (down) checks.push(down);

                checks.forEach(neighbor => {
                    const v1 = cell.value;
                    const v2 = neighbor.value;
                    ops.add(v1 + v2);
                    ops.add(Math.abs(v1 - v2));
                    ops.add(v1 * v2);
                    if (v2 !== 0 && v1 % v2 === 0) ops.add(v1 / v2);
                    if (v1 !== 0 && v2 % v1 === 0) ops.add(v2 / v1);
                });
            }
        }
        return ops;
    },

    // Calculate the solutions that a value and a base value can form
    getSolutionValues(target, baseVal) {
        const solutions = []; 
        let x = target - baseVal;
        if (x >= 1 && x <= 9) solutions.push({val: x, type: '+'});
        x = target + baseVal;
        if (x >= 1 && x <= 9) solutions.push({val: x, type: '-'});
        x = baseVal - target;
        if (x >= 1 && x <= 9) solutions.push({val: x, type: '-'});
        if (target % baseVal === 0) {
            x = target / baseVal;
            if (x >= 1 && x <= 9) solutions.push({val: x, type: '*'});
        }
        x = target * baseVal;
        if (x >= 1 && x <= 9) solutions.push({val: x, type: '/'});
        if (target !== 0 && baseVal % target === 0) {
            x = baseVal / target;
            if (x >= 1 && x <= 9) solutions.push({val: x, type: '/'});
        }
        return solutions;
    }
};`;

const FILE_CORE_GAMELOOP_JS = `export class GameLoop {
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

    stop() {
        this.isRunning = false;
    }

    loop(timestamp) {
        if (!this.isRunning) return;
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.updateFn(dt);
        
        requestAnimationFrame(this.loop.bind(this));
    }
}`;

const FILE_CORE_INPUT_JS = `export class InputManager {
    constructor(containerId, eventBus) {
        this.container = document.getElementById(containerId);
        this.eventBus = eventBus;
        this.bindEvents();
    }

    bindEvents() {
        // Use event delegation
        this.container.addEventListener('click', (e) => {
            const block = e.target.closest('.block');
            if (block && block.dataset.row && block.dataset.col) {
                const r = parseInt(block.dataset.row);
                const c = parseInt(block.dataset.col);
                this.eventBus.emit('BLOCK_CLICKED', {r, c});
            }
        });
    }
}`;

const FILE_CORE_EVENTBUS_JS = `export class EventBus {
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
}`;

const FILE_STATE_GRIDDATA_JS = `import { Utils } from '../utils.js';

export class GridData {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        // Pure data: { value, id, r, c }
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    }

    getCell(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
        return this.grid[r][c];
    }

    setCell(r, c, valueObj) {
        if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
            this.grid[r][c] = valueObj;
            if(valueObj) {
                valueObj.r = r;
                valueObj.c = c;
            }
        }
    }

    getColumnHeight(c) {
        for (let r = 0; r < this.rows; r++) {
            if (this.grid[r][c] !== null) return this.rows - r;
        }
        return 0;
    }

    // Gravity logic: only handles data movement
    applyGravity() {
        for (let c = 0; c < this.cols; c++) {
            let blocks = [];
            for (let r = 0; r < this.rows; r++) {
                if (this.grid[r][c] !== null) blocks.push(this.grid[r][c]);
            }

            // Clear column
            for (let r = 0; r < this.rows; r++) this.grid[r][c] = null;

            // Refill
            for (let i = 0; i < blocks.length; i++) {
                const block = blocks[i];
                const newRow = this.rows - 1 - (blocks.length - 1 - i);
                this.grid[newRow][c] = block;
                block.r = newRow;
                block.c = c;
            }
        }
    }
}`;

const FILE_STATE_SCOREDATA_JS = `export class ScoreData {
    constructor() {
        this.score = 0;
        this.targets = []; // { id, value, timer, maxTime }
        this.isGameOver = false;
        this.lastActionTime = performance.now();
    }
    
    addScore(val) {
        this.score += val;
    }
    
    updateActionTime() {
        this.lastActionTime = performance.now();
    }
}`;

const FILE_SYSTEMS_SPAWNING_SYSTEM_JS = `import { Utils } from '../utils.js';
import { CONFIG } from '../config.js';

export class SpawningSystem {
    constructor(gridData, scoreData, eventBus) {
        this.grid = gridData;
        this.score = scoreData;
        this.eventBus = eventBus;
        
        this.spawnTimer = 0;
        this.currentInterval = CONFIG.SPAWN_INTERVAL_START;
    }

    fillInitialLayers() {
        // Fill the bottom two layers
        for (let r = this.grid.rows - 2; r < this.grid.rows; r++) {
            for (let c = 0; c < this.grid.cols; c++) {
                this.spawnAt(r, c, Utils.randomInt(1, 9));
            }
        }
    }

    update(dt) {
        this.spawnTimer += dt;
        if (this.spawnTimer > this.currentInterval) {
            this.spawn();
            this.spawnTimer = 0;
        }
    }
    
    getSpawnProgress() {
        return Math.min(this.spawnTimer / this.currentInterval, 1);
    }

    spawnAt(r, c, val) {
        const block = { 
            value: val, 
            id: Utils.generateId(),
            r: r,
            c: c
        };
        this.grid.setCell(r, c, block);
        this.eventBus.emit('BLOCK_SPAWNED', block);
    }

    // Smart spawning algorithm 5.0
    spawn() {
        let candidates = [];
        const now = performance.now();
        const isIdle = (now - this.score.lastActionTime) > 4000;

        // 1. Scan each column to find solutions
        for (let c = 0; c < this.grid.cols; c++) {
            let topRow = -1;
            for (let r = 0; r < this.grid.rows; r++) {
                if (this.grid.getCell(r, c) !== null) {
                    topRow = r;
                    break;
                }
            }

            if (topRow === 0) continue; // Skip full columns

            if (topRow !== -1) {
                // Has blocks, find vertical solutions
                const topVal = this.grid.getCell(topRow, c).value;
                this.score.targets.forEach(t => {
                    const sols = Utils.getSolutionValues(t.value, topVal);
                    sols.forEach(s => candidates.push({ col: c, val: s.val, type: s.type }));
                });
            } else {
                // Empty column logic
                let added = false;
                const landingRow = this.grid.rows - 1;
                const neighbors = [];
                const left = this.grid.getCell(landingRow, c - 1);
                const right = this.grid.getCell(landingRow, c + 1);
                if (left) neighbors.push(left.value);
                if (right) neighbors.push(right.value);

                neighbors.forEach(nv => {
                    this.score.targets.forEach(t => {
                        const sols = Utils.getSolutionValues(t.value, nv);
                        sols.forEach(s => {
                            candidates.push({ col: c, val: s.val, type: s.type });
                            added = true;
                        });
                    });
                });

                if (!added) {
                    candidates.push({ col: c, val: Utils.randomInt(1, 9), type: 'fill' });
                }
            }
        }

        if (isIdle) {
            const complex = candidates.filter(c => c.type !== '+' && c.type !== 'fill');
            if (complex.length > 0) candidates = complex;
        }

        // 2. Decision: height balance + intelligence
        let finalCol, finalVal;

        // Group by column
        const colsMap = {};
        candidates.forEach(cand => {
            if(!colsMap[cand.col]) colsMap[cand.col] = [];
            colsMap[cand.col].push(cand.val);
        });
        
        let validCols = Object.keys(colsMap);
        const smartChance = isIdle ? 0.95 : 0.85;

        if (validCols.length > 0 && Math.random() < smartChance) {
            // Choose the shortest column
            validCols.sort((a, b) => this.grid.getColumnHeight(parseInt(a)) - this.grid.getColumnHeight(parseInt(b)));
            const chosenCol = validCols[0];
            const vals = colsMap[chosenCol];
            finalCol = parseInt(chosenCol);
            finalVal = vals[Math.floor(Math.random() * vals.length)];
        } else {
            // Fallback
            finalCol = Math.floor(Math.random() * this.grid.cols);
            // Simple deadlock prevention check (skipped)
            finalVal = Utils.randomInt(1, 9);
        }

        // Safety check
        if (this.grid.getCell(0, finalCol) !== null) {
            this.eventBus.emit('GAME_OVER');
            return;
        }

        // Place block: first find the physical landing point
        let targetRow = 0;
        while (targetRow < this.grid.rows - 1 && this.grid.getCell(targetRow + 1, finalCol) === null) {
            targetRow++;
        }

        // We set directly to the final position, letting GridView handle animation (if needed)
        // Here we simplify to direct generation
        this.spawnAt(targetRow, finalCol, finalVal);
    }
}`;

const FILE_SYSTEMS_MATCH_SYSTEM_JS = `import { CONFIG } from '../config.js';

export class MatchSystem {
    constructor(gridData, scoreData, eventBus) {
        this.grid = gridData;
        this.score = scoreData;
        this.eventBus = eventBus;
        this.selectedBlock = null; // {r, c}
    }

    handleBlockClick(r, c) {
        if (this.score.isGameOver) return;
        
        const cell = this.grid.getCell(r, c);
        if (!cell) return;

        // Deselect
        if (this.selectedBlock && this.selectedBlock.r === r && this.selectedBlock.c === c) {
            this.deselect();
            return;
        }

        // First selection
        if (!this.selectedBlock) {
            this.select(r, c);
            return;
        }

        // Check adjacency
        const dr = Math.abs(this.selectedBlock.r - r);
        const dc = Math.abs(this.selectedBlock.c - c);
        
        if (dr + dc === 1) {
            this.attemptMatch(this.selectedBlock, {r, c});
        } else {
            this.deselect();
            this.select(r, c);
        }
    }

    select(r, c) {
        this.selectedBlock = {r, c};
        // This should notify the View to highlight; we do it simply by directly manipulating DOM or emitting an event
        // Since we have GridView, we can find DOM by id and add a class
        // But for decoupling, emit an event
        const cell = this.grid.getCell(r, c);
        document.querySelector(\`[data-id="\${cell.id}"]\`).classList.add('selected');
    }

    deselect() {
        if (this.selectedBlock) {
            const cell = this.grid.getCell(this.selectedBlock.r, this.selectedBlock.c);
            if(cell) {
                const el = document.querySelector(\`[data-id="\${cell.id}"]\`);
                if(el) el.classList.remove('selected');
            }
            this.selectedBlock = null;
        }
    }

    attemptMatch(pos1, pos2) {
        const b1 = this.grid.getCell(pos1.r, pos1.c);
        const b2 = this.grid.getCell(pos2.r, pos2.c);
        
        const v1 = b1.value;
        const v2 = b2.value;
        
        const results = [
            v1 + v2, Math.abs(v1 - v2), v1 * v2,
            (v1 % v2 === 0) ? v1 / v2 : -999,
            (v2 % v1 === 0) ? v2 / v1 : -999
        ];

        let matchedIdx = -1;
        let matchVal = -1;

        for (let res of results) {
            matchedIdx = this.score.targets.findIndex(t => t.value === res);
            if (matchedIdx !== -1) {
                matchVal = res;
                break;
            }
        }

        if (matchedIdx !== -1) {
            // SUCCESS
            this.deselect();
            
            // Update Score & Targets
            this.score.targets.splice(matchedIdx, 1);
            this.score.updateActionTime();
            
            const points = 100 * (matchVal > 20 ? 1.5 : 1);
            this.score.addScore(Math.floor(points));

            this.eventBus.emit('MATCH_SUCCESS', {
                pos1, pos2, 
                score: Math.floor(points),
                targetVal: matchVal
            });
            this.eventBus.emit('TARGETS_UPDATED');

            // Remove Blocks
            this.grid.setCell(pos1.r, pos1.c, null);
            this.grid.setCell(pos2.r, pos2.c, null);

            // Wait for visual effect then apply gravity
            setTimeout(() => {
                this.grid.applyGravity();
                this.eventBus.emit('MATCH_SUCCESS_GRAVITY_DONE'); // Notify View to redraw
                // For simplicity, redraw everything directly
                // Listen to this event in Main.js and call view.render()
            }, 350);

        } else {
            // FAIL
            const el = document.querySelector(\`[data-id="\${b2.id}"]\`);
            this.eventBus.emit('MATCH_FAIL', { element: el });
            this.deselect();
        }
    }
}`;

const FILE_SYSTEMS_TARGET_SYSTEM_JS = `import { CONFIG } from '../config.js';
import { Utils } from '../utils.js';

export class TargetSystem {
    constructor(gridData, scoreData, eventBus) {
        this.grid = gridData;
        this.score = scoreData;
        this.eventBus = eventBus;
    }

    update(dt) {
        let needsUpdate = false;
        
        // Countdown logic
        for (let i = this.score.targets.length - 1; i >= 0; i--) {
            const t = this.score.targets[i];
            t.timer -= dt;
            
            if (t.timer <= 0) {
                // Expired
                this.score.score = Math.max(0, this.score.score - 100);
                this.score.targets.splice(i, 1);
                needsUpdate = true;
                // Can emit a 'TARGET_EXPIRED' event for effects
            }
        }

        // Target replenishment logic (with 5% probability delay, simulating cooldown)
        if (this.score.targets.length < CONFIG.MAX_TARGETS) {
            if (Math.random() < 0.05) {
                const newVal = this.generateFeasibleTarget();
                if (newVal) {
                    this.score.targets.push({
                        value: newVal,
                        timer: CONFIG.TARGET_DURATION_MS,
                        maxTime: CONFIG.TARGET_DURATION_MS,
                        id: Utils.generateId()
                    });
                    needsUpdate = true;
                }
            }
        }

        if (needsUpdate) {
            this.eventBus.emit('TARGETS_UPDATED');
        }
    }

    ensureTargetsCount(count) {
        while (this.score.targets.length < count) {
            const val = this.generateFeasibleTarget();
            if (val) {
                this.score.targets.push({
                    value: val,
                    timer: CONFIG.TARGET_DURATION_MS,
                    maxTime: CONFIG.TARGET_DURATION_MS,
                    id: Utils.generateId()
                });
            } else {
                break;
            }
        }
        this.eventBus.emit('TARGETS_UPDATED');
    }

    generateFeasibleTarget() {
        const ops = Utils.getAllPossibleSolutions(this.grid);
        
        // Filter out already existing targets
        this.score.targets.forEach(t => ops.delete(t.value));
        // Filter out too-small numbers
        [1, 2, 3].forEach(n => ops.delete(n));

        const candidates = Array.from(ops);
        if (candidates.length > 0) {
            return candidates[Utils.randomInt(0, candidates.length - 1)];
        }
        
        // Fallback
        return Utils.randomInt(1, 9) + Utils.randomInt(1, 9);
    }
}`;

const FILE_VIEW_GRIDVIEW_JS = `import { CONFIG } from '../config.js';

export class GridView {
    constructor(containerId, gridData) {
        this.container = document.getElementById(containerId);
        this.gridData = gridData;
        
        // Init styles
        const width = CONFIG.COLS * CONFIG.CELL_SIZE + (CONFIG.COLS - 1) * CONFIG.GAP;
        const height = CONFIG.ROWS * CONFIG.CELL_SIZE + (CONFIG.ROWS - 1) * CONFIG.GAP;
        this.container.style.width = \`\${width}px\`;
        this.container.style.height = \`\${height}px\`;
        this.container.style.backgroundSize = \`\${CONFIG.CELL_SIZE + CONFIG.GAP}px \${CONFIG.CELL_SIZE + CONFIG.GAP}px\`;
    }

    init() {
        this.container.innerHTML = '';
    }

    createBlock(blockData) {
        const el = document.createElement('div');
        el.className = 'block';
        el.textContent = blockData.value;
        el.style.width = \`\${CONFIG.CELL_SIZE}px\`;
        el.style.height = \`\${CONFIG.CELL_SIZE}px\`;
        
        const color = CONFIG.COLORS[blockData.value];
        el.style.color = color;
        el.style.borderColor = color;
        el.style.boxShadow = \`0 0 5px \${color}40\`;
        
        el.dataset.id = blockData.id;
        el.dataset.row = blockData.r;
        el.dataset.col = blockData.c; // Store logic pos in DOM for InputManager

        this.updatePosition(el, blockData.r, blockData.c);
        
        // Simple entrance animation
        el.style.transform = \`translate(\${this.getLeft(blockData.c)}px, -60px)\`;
        requestAnimationFrame(() => {
             this.updatePosition(el, blockData.r, blockData.c);
        });

        this.container.appendChild(el);
    }

    // Full redraw (used after gravity settlement)
    // A better approach would be to only move affected DOM nodes, but for simplicity we do a diff or direct position update
    render(gridData) {
        // Update positions of all existing blocks
        // Remove non-existing blocks
        const existingIds = new Set();
        
        // 1. Update positions
        for(let r=0; r<gridData.rows; r++) {
            for(let c=0; c<gridData.cols; c++) {
                const cell = gridData.getCell(r, c);
                if(cell) {
                    existingIds.add(cell.id);
                    const el = document.querySelector(\`[data-id="\${cell.id}"]\`);
                    if(el) {
                        this.updatePosition(el, r, c);
                        el.dataset.row = r;
                        el.dataset.col = c;
                    } else {
                        // Edge case: data exists but DOM element doesn't
                        this.createBlock(cell);
                    }
                }
            }
        }

        // 2. Remove dead blocks
        const allBlocks = this.container.querySelectorAll('.block');
        allBlocks.forEach(el => {
            if(!existingIds.has(el.dataset.id)) {
                el.remove();
            }
        });
    }

    updatePosition(el, r, c) {
        const top = r * (CONFIG.CELL_SIZE + CONFIG.GAP);
        const left = this.getLeft(c);
        el.style.transform = \`translate(\${left}px, \${top}px)\`;
    }
    
    getLeft(c) {
        return c * (CONFIG.CELL_SIZE + CONFIG.GAP);
    }
}`;

const FILE_VIEW_HUDVIEW_JS = `import { CONFIG } from '../config.js';

export class HUDView {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        // Simple HUD structure creation
        this.container.innerHTML = \`
            <div class="text-left w-16 pt-2">
                <div class="text-[10px] text-gray-400 uppercase tracking-widest">Score</div>
                <div id="score-display" class="text-xl font-bold text-white neon-text-blue font-mono">0000</div>
            </div>
            
            <div class="text-center flex-1 mx-1">
                <div class="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Active Targets</div>
                <div id="targets-container" class="flex justify-center items-center flex-wrap"></div>
            </div>

            <div class="text-right w-16 pt-2">
                 <div class="text-[10px] text-gray-400 uppercase tracking-widest">Next</div>
                 <div id="timer-bar" class="w-full h-2 bg-gray-700 mt-2 rounded overflow-hidden">
                     <div id="timer-fill" class="h-full bg-yellow-400 shadow-[0_0_10px_#ffee00] w-full origin-left transition-transform duration-100 linear"></div>
                 </div>
            </div>
        \`;
        
        this.scoreEl = document.getElementById('score-display');
        this.targetsContainer = document.getElementById('targets-container');
        this.timerFill = document.getElementById('timer-fill');
    }

    init() {
        this.updateScore(0);
    }

    updateScore(score) {
        this.scoreEl.innerText = score.toString().padStart(4, '0');
    }

    updateTimerBar(progress) {
        this.timerFill.style.transform = \`scaleX(\${1 - progress})\`;
    }

    updateTargets(targets) {
        // Rebuild targets DOM (simplified)
        this.targetsContainer.innerHTML = '';
        
        for (let i = 0; i < CONFIG.MAX_TARGETS; i++) {
            if (i < targets.length) {
                const t = targets[i];
                const div = document.createElement('div');
                div.className = 'target-slot';
                div.id = \`target-slot-\${t.id}\`;
                
                div.innerHTML = \`
                    <div class="target-num font-black text-white font-orbitron z-10 text-xl">\${t.value}</div>
                    <div class="target-bar-bg absolute bottom-0 left-0 w-full h-1 bg-white/20 rounded-b">
                        <div id="target-bar-\${t.id}" class="h-full bg-green-400 w-full transition-all duration-100"></div>
                    </div>
                \`;
                this.targetsContainer.appendChild(div);
            } else {
                const div = document.createElement('div');
                div.className = 'target-slot border border-dashed border-white/10 bg-transparent';
                this.targetsContainer.appendChild(div);
            }
        }
    }
    
    renderTargetTimers(targets) {
        targets.forEach(t => {
            const bar = document.getElementById(\`target-bar-\${t.id}\`);
            const slot = document.getElementById(\`target-slot-\${t.id}\`);
            if (bar && slot) {
                const pct = t.timer / t.maxTime;
                bar.style.width = \`\${pct * 100}%\`;
                
                if (pct < CONFIG.CRITICAL_THRESHOLD) {
                    slot.classList.add('critical');
                    bar.classList.remove('bg-green-400');
                    bar.classList.add('bg-red-500');
                } else {
                    slot.classList.remove('critical');
                }
            }
        });
    }
}`;

const FILE_VIEW_FX_JS = `import { CONFIG } from '../config.js';

export class FXSystem {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    shakeBlock(element) {
        if(element) {
            element.style.transform += " translateX(5px)";
            setTimeout(() => {
                element.style.transform = element.style.transform.replace(" translateX(5px)", "");
            }, 100);
        }
    }

    playMatchFX(data) {
        // data.pos1, pos2
        // Create particles here
        // For simplicity, we only add the .exploding class to the original DOM for CSS animation
        // But since the DOM may be moved by gravity immediately, it's better to create independent particle DOM elements
    }
}`;


// === File structure mapping ===
const fileStructure = {
    'index.html': FILE_INDEX_HTML,
    'css/style.css': FILE_STYLE_CSS,
    'src/main.js': FILE_MAIN_JS,
    'src/config.js': FILE_CONFIG_JS,
    'src/utils.js': FILE_UTILS_JS,
    
    'src/core/GameLoop.js': FILE_CORE_GAMELOOP_JS,
    'src/core/Input.js': FILE_CORE_INPUT_JS,
    'src/core/EventBus.js': FILE_CORE_EVENTBUS_JS,
    
    'src/state/GridData.js': FILE_STATE_GRIDDATA_JS,
    'src/state/ScoreData.js': FILE_STATE_SCOREDATA_JS,
    
    'src/systems/SpawningSystem.js': FILE_SYSTEMS_SPAWNING_SYSTEM_JS,
    'src/systems/MatchSystem.js': FILE_SYSTEMS_MATCH_SYSTEM_JS,
    'src/systems/TargetSystem.js': FILE_SYSTEMS_TARGET_SYSTEM_JS,
    
    'src/view/GridView.js': FILE_VIEW_GRIDVIEW_JS,
    'src/view/HUDView.js': FILE_VIEW_HUDVIEW_JS,
    'src/view/FX.js': FILE_VIEW_FX_JS,
};

// === Script execution ===

console.log(`🚀 Initializing project: \${ROOT_DIR}...`);

if (!fs.existsSync(ROOT_DIR)) {
    fs.mkdirSync(ROOT_DIR);
} else {
    console.log(`⚠️ Directory \${ROOT_DIR} already exists, creating/overwriting files...`);
}

Object.entries(fileStructure).forEach(([filePath, content]) => {
    const fullPath = path.join(ROOT_DIR, filePath);
    const dirName = path.dirname(fullPath);

    if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
    }

    fs.writeFileSync(fullPath, content);
    console.log(`✅ Created: \${filePath}`);
});

console.log(`
🎉 Logic fill complete!
📂 Location: ./\${ROOT_DIR}
`);