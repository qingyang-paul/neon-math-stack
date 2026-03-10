export const Utils = {
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },

    // [保留] 简单的集合返回，用于快速检查（如果其他地方用到）
    getAllPossibleSolutions(gridData) {
        const map = this.analyzeBoardSolutions(gridData);
        return new Set(map.keys());
    },

    // [新增] 深度分析：返回 Map<结果数值, Array<[id1, id2]>>
    // 让我们知道每个结果可以通过哪些方块组合得到
    analyzeBoardSolutions(gridData) {
        const solutions = new Map(); // value -> [[id1, id2], [id3, id4]...]

        const addSol = (val, id1, id2) => {
            if (!solutions.has(val)) solutions.set(val, []);
            solutions.get(val).push([id1, id2]);
        };

        for (let r = 0; r < gridData.rows; r++) {
            for (let c = 0; c < gridData.cols; c++) {
                const cell = gridData.getCell(r, c);
                if (!cell) continue;
                
                const checks = [];
                const right = gridData.getCell(r, c + 1);
                if (right) checks.push(right);
                const down = gridData.getCell(r + 1, c);
                if (down) checks.push(down);

                checks.forEach(neighbor => {
                    const v1 = cell.value;
                    const v2 = neighbor.value;
                    const id1 = cell.id;
                    const id2 = neighbor.id;

                    addSol(v1 + v2, id1, id2);
                    addSol(Math.abs(v1 - v2), id1, id2);
                    addSol(v1 * v2, id1, id2);
                    if (v2 !== 0 && v1 % v2 === 0) addSol(v1 / v2, id1, id2);
                    if (v1 !== 0 && v2 % v1 === 0) addSol(v2 / v1, id1, id2);
                });
            }
        }
        return solutions;
    },

    // 计算某个数值和基准值能组成的解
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
};