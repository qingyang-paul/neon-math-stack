import { CONFIG } from '../config.js';

export class GridView {
    constructor(containerId, gridData) {
        this.container = document.getElementById(containerId);
        this.gridData = gridData;
        
        // Init styles
        const width = CONFIG.COLS * CONFIG.CELL_SIZE + (CONFIG.COLS - 1) * CONFIG.GAP;
        const height = CONFIG.ROWS * CONFIG.CELL_SIZE + (CONFIG.ROWS - 1) * CONFIG.GAP;
        this.container.style.width = `${width}px`;
        this.container.style.height = `${height}px`;
        this.container.style.backgroundSize = `${CONFIG.CELL_SIZE + CONFIG.GAP}px ${CONFIG.CELL_SIZE + CONFIG.GAP}px`;
    }

    init() {
        this.container.innerHTML = '';
    }

    createBlock(blockData) {
        const el = document.createElement('div');
        el.className = 'block';
        el.textContent = blockData.value;
        el.style.width = `${CONFIG.CELL_SIZE}px`;
        el.style.height = `${CONFIG.CELL_SIZE}px`;
        
        const color = CONFIG.COLORS[blockData.value];
        el.style.color = color;
        el.style.borderColor = color;
        el.style.boxShadow = `0 0 5px ${color}40`;
        
        el.dataset.id = blockData.id;
        el.dataset.row = blockData.r;
        el.dataset.col = blockData.c; // Store logic pos in DOM for InputManager

        this.updatePosition(el, blockData.r, blockData.c);
        
        // Simple entrance animation
        el.style.transform = `translate(${this.getLeft(blockData.c)}px, -60px)`;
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
                    const el = document.querySelector(`[data-id="${cell.id}"]`);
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
        el.style.transform = `translate(${left}px, ${top}px)`;
    }
    
    getLeft(c) {
        return c * (CONFIG.CELL_SIZE + CONFIG.GAP);
    }
}