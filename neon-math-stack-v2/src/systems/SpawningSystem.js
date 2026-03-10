import { Utils } from '../utils.js';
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
        // 填充底部两层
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

    // 智能掉落算法 5.0
    spawn() {
        let candidates = [];
        const now = performance.now();
        const isIdle = (now - this.score.lastActionTime) > 4000;

        // 1. 扫描每一列寻找解法
        for (let c = 0; c < this.grid.cols; c++) {
            let topRow = -1;
            for (let r = 0; r < this.grid.rows; r++) {
                if (this.grid.getCell(r, c) !== null) {
                    topRow = r;
                    break;
                }
            }
            
            if (topRow === 0) continue; // 满列跳过

            if (topRow !== -1) {
                // 有方块，寻找垂直解
                const topVal = this.grid.getCell(topRow, c).value;
                this.score.targets.forEach(t => {
                    const sols = Utils.getSolutionValues(t.value, topVal);
                    sols.forEach(s => candidates.push({ col: c, val: s.val, type: s.type }));
                });
            } else {
                // 空列逻辑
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

        // 2. 决策：高度均衡 + 智能
        let finalCol, finalVal;
        
        // 按列分组
        const colsMap = {};
        candidates.forEach(cand => {
            if(!colsMap[cand.col]) colsMap[cand.col] = [];
            colsMap[cand.col].push(cand.val);
        });
        
        let validCols = Object.keys(colsMap);
        const smartChance = isIdle ? 0.95 : 0.85;

        if (validCols.length > 0 && Math.random() < smartChance) {
            // 选最矮的列
            validCols.sort((a, b) => this.grid.getColumnHeight(parseInt(a)) - this.grid.getColumnHeight(parseInt(b)));
            const chosenCol = validCols[0];
            const vals = colsMap[chosenCol];
            finalCol = parseInt(chosenCol);
            finalVal = vals[Math.floor(Math.random() * vals.length)];
        } else {
            // Fallback
            finalCol = Math.floor(Math.random() * this.grid.cols);
            // 简单的防止死局检查略
            finalVal = Utils.randomInt(1, 9);
        }

        // 安全检查
        if (this.grid.getCell(0, finalCol) !== null) {
            this.eventBus.emit('GAME_OVER');
            return;
        }

        // 放置方块：先找到物理落点
        let targetRow = 0;
        while (targetRow < this.grid.rows - 1 && this.grid.getCell(targetRow + 1, finalCol) === null) {
            targetRow++;
        }
        
        // 我们直接设置到最终位置，让 GridView 处理动画（如果需要）
        // 在这里我们简化为直接生成
        this.spawnAt(targetRow, finalCol, finalVal);
    }
}