import { CONFIG } from '../config.js';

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
        document.querySelector(`[data-id="${cell.id}"]`).classList.add('selected');
    }

    deselect() {
        if (this.selectedBlock) {
            const cell = this.grid.getCell(this.selectedBlock.r, this.selectedBlock.c);
            if(cell) {
                const el = document.querySelector(`[data-id="${cell.id}"]`);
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
            const el = document.querySelector(`[data-id="${b2.id}"]`);
            this.eventBus.emit('MATCH_FAIL', { element: el });
            this.deselect();
        }
    }
}