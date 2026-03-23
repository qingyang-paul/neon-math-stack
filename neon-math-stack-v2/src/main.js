import { GameLoop } from './core/GameLoop.js';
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
            // Note: gravity hasn't been applied yet here; don't do a full redraw, only handle effects
        });
        
        // >>>>> [Add fix code here] <<<<<
        // Listen for the gravity-settled event; data layer is now updated, view must be synced
        this.eventBus.on('MATCH_SUCCESS_GRAVITY_DONE', () => {
            this.gridView.render(this.gridData);
        });
        // >>>>> [End addition] <<<<<
        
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
