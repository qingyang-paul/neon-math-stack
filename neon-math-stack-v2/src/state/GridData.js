import { Utils } from '../utils.js';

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
}