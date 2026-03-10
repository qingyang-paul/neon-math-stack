export class ScoreData {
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
}