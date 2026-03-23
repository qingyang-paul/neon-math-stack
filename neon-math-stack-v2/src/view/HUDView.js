import { CONFIG } from '../config.js';

export class HUDView {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        // Simple HUD structure creation
        this.container.innerHTML = `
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
        `;
        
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
        this.timerFill.style.transform = `scaleX(${1 - progress})`;
    }

    updateTargets(targets) {
        // Rebuild targets DOM (simplified)
        this.targetsContainer.innerHTML = '';
        
        for (let i = 0; i < CONFIG.MAX_TARGETS; i++) {
            if (i < targets.length) {
                const t = targets[i];
                const div = document.createElement('div');
                div.className = 'target-slot';
                div.id = `target-slot-${t.id}`;
                
                div.innerHTML = `
                    <div class="target-num font-black text-white font-orbitron z-10 text-xl">${t.value}</div>
                    <div class="target-bar-bg absolute bottom-0 left-0 w-full h-1 bg-white/20 rounded-b">
                        <div id="target-bar-${t.id}" class="h-full bg-green-400 w-full transition-all duration-100"></div>
                    </div>
                `;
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
            const bar = document.getElementById(`target-bar-${t.id}`);
            const slot = document.getElementById(`target-slot-${t.id}`);
            if (bar && slot) {
                const pct = t.timer / t.maxTime;
                bar.style.width = `${pct * 100}%`;
                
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
}