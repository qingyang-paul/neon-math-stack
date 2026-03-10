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
        
        // 倒计时逻辑
        for (let i = this.score.targets.length - 1; i >= 0; i--) {
            const t = this.score.targets[i];
            t.timer -= dt;
            
            if (t.timer <= 0) {
                // Expired
                this.score.score = Math.max(0, this.score.score - 100);
                this.score.targets.splice(i, 1);
                needsUpdate = true;
                // 可以 emit 一个 'TARGET_EXPIRED' 事件做特效
            }
        }

        // 补充目标逻辑 (带 5% 概率延迟，模拟冷却)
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

    // [核心修改] 智能目标生成：避免资源冲突
    generateFeasibleTarget() {
        // 1. 获取全图解法详细映射 Map<Result, Array<[id1, id2]>>
        const solMap = Utils.analyzeBoardSolutions(this.grid);
        
        // 2. 标记“关键资源” (Critical Resources)
        // 如果现有的某个目标，在当前盘面上只剩 1 种解法，
        // 那么构成这唯一解法的两个方块就是“关键资源”，绝对不能被新目标抢走。
        const criticalIds = new Set();
        
        this.score.targets.forEach(t => {
            const pairs = solMap.get(t.value);
            // 注意：如果 pairs 不存在，说明该目标当前已暂时无解（等待掉落），不计入冲突
            if (pairs && pairs.length === 1) {
                criticalIds.add(pairs[0][0]);
                criticalIds.add(pairs[0][1]);
            }
        });

        // 3. 筛选候选目标
        const validCandidates = [];

        for (const [val, pairs] of solMap.entries()) {
            // 3.1 过滤掉已存在的目标 (避免重复)
            if (this.score.targets.some(t => t.value === val)) continue;
            // 3.2 过滤掉太小的数字 (保留难度)
            if (val <= 3) continue;

            // 3.3 [关键] 检查该数字是否有“安全解法”
            // 安全解法 = 不需要使用任何 criticalIds 就能凑出来的解法
            const hasSafeSolution = pairs.some(pair => {
                return !criticalIds.has(pair[0]) && !criticalIds.has(pair[1]);
            });

            if (hasSafeSolution) {
                validCandidates.push(val);
            }
        }

        // 4. 决策
        if (validCandidates.length > 0) {
            // 优先从安全候选里选
            return validCandidates[Utils.randomInt(0, validCandidates.length - 1)];
        }
        
        // Fallback 1: 盘面非常拥挤，没有安全候选。
        // 只能允许冲突（总比不生成好），从所有可行解里选一个未重复的。
        const allCandidates = Array.from(solMap.keys()).filter(v => v > 3 && !this.score.targets.some(t => t.value === v));
        if (allCandidates.length > 0) {
             return allCandidates[Utils.randomInt(0, allCandidates.length - 1)];
        }

        // Fallback 2: 实在没辙了 (极罕见)，随机生成
        return Utils.randomInt(1, 9) + Utils.randomInt(1, 9);
    }
}