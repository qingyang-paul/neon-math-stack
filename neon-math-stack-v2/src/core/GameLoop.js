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
}