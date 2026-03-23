import { CONFIG } from '../config.js';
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

    // [Core change] Smart target generation: avoid resource conflicts
    generateFeasibleTarget() {
        // 1. Get full board solution detailed map: Map<Result, Array<[id1, id2]>>
        const solMap = Utils.analyzeBoardSolutions(this.grid);

        // 2. Mark “critical resources”
        // If an existing target has only 1 solution left on the current board,
        // then the two blocks making up that unique solution are “critical resources” that cannot be used by new targets.
        const criticalIds = new Set();

        this.score.targets.forEach(t => {
            const pairs = solMap.get(t.value);
            // Note: if pairs don't exist, the target currently has no solution (waiting for spawn), skip conflict check
            if (pairs && pairs.length === 1) {
                criticalIds.add(pairs[0][0]);
                criticalIds.add(pairs[0][1]);
            }
        });

        // 3. Filter candidate targets
        const validCandidates = [];

        for (const [val, pairs] of solMap.entries()) {
            // 3.1 Filter out already existing targets (avoid duplicates)
            if (this.score.targets.some(t => t.value === val)) continue;
            // 3.2 Filter out too-small numbers (maintain difficulty)
            if (val <= 3) continue;

            // 3.3 [Key] Check if this number has a “safe solution”
            // Safe solution = a solution that doesn't require any criticalIds
            const hasSafeSolution = pairs.some(pair => {
                return !criticalIds.has(pair[0]) && !criticalIds.has(pair[1]);
            });

            if (hasSafeSolution) {
                validCandidates.push(val);
            }
        }

        // 4. Decision
        if (validCandidates.length > 0) {
            // Prioritize selecting from safe candidates
            return validCandidates[Utils.randomInt(0, validCandidates.length - 1)];
        }

        // Fallback 1: board is very crowded, no safe candidates.
        // Must allow conflicts (better than not generating), pick a non-duplicate from all feasible solutions.
        const allCandidates = Array.from(solMap.keys()).filter(v => v > 3 && !this.score.targets.some(t => t.value === v));
        if (allCandidates.length > 0) {
             return allCandidates[Utils.randomInt(0, allCandidates.length - 1)];
        }

        // Fallback 2: truly stuck (very rare), generate randomly
        return Utils.randomInt(1, 9) + Utils.randomInt(1, 9);
    }
}