const fs = require('fs');
const path = require('path');

// 项目根目录名称
const ROOT_DIR = 'neon-math-stack-v2';

// 文件结构定义
// key 是文件路径，value 是文件的初始内容
const fileStructure = {
    // === 根目录 ===
    'index.html': `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Neon Math Stack V2</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="./css/style.css">
</head>
<body class="bg-gray-900 text-white overflow-hidden">
    <div id="app">
        <!-- 游戏容器 -->
        <div id="hud-layer"></div>
        <div id="game-layer"></div>
        <div id="fx-layer"></div>
    </div>
    
    <!-- 入口文件 -->
    <script type="module" src="./src/main.js"></script>
</body>
</html>`,

    'css/style.css': `/* 全局样式与自定义动画 */
body {
    font-family: 'Roboto Mono', monospace;
    touch-action: none;
}
/* 在这里添加您的霓虹特效样式 */
`,

    // === 源代码 - 入口与配置 ===
    'src/main.js': `import { GameLoop } from './core/GameLoop.js';
import { GridData } from './state/GridData.js';
import { GridView } from './view/GridView.js';

/**
 * 游戏入口文件
 * 负责初始化各个模块并启动游戏循环
 */
class Game {
    constructor() {
        this.init();
    }

    init() {
        console.log("Neon Math Stack System Initializing...");
        // 1. 初始化数据层
        // 2. 初始化视图层
        // 3. 初始化输入监听
        // 4. 启动循环
    }
}

new Game();
`,

    'src/config.js': `/**
 * 游戏常量配置
 */
export const CONFIG = {
    COLS: 6,
    ROWS: 9,
    CELL_SIZE: 55,
    GAP: 4,
    SPAWN_INTERVAL_START: 2000,
    COLORS: {
        1: '#ff4d4d', 
        2: '#ff9f43', 
        // ...
    }
};
`,

    'src/utils.js': `/**
 * 通用工具函数
 */
export const Utils = {
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
};
`,

    // === 核心引擎 ===
    'src/core/GameLoop.js': `/**
 * 游戏主循环
 * 负责计算 DeltaTime 并驱动各个 System
 */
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

    loop(timestamp) {
        if (!this.isRunning) return;
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.updateFn(dt);
        
        requestAnimationFrame(this.loop.bind(this));
    }
}
`,

    'src/core/Input.js': `/**
 * 输入管理器
 * 处理点击、触摸事件，并转换为游戏坐标
 */
export class InputManager {
    constructor(gridElement) {
        this.el = gridElement;
        this.bindEvents();
    }

    bindEvents() {
        // ... click, touchstart ...
    }
}
`,

    'src/core/EventBus.js': `/**
 * 简单的事件总线 (Pub/Sub)
 * 用于解耦逻辑层和视图层
 */
export class EventBus {
    constructor() {
        this.listeners = {};
    }

    on(event, callback) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(callback);
    }

    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(cb => cb(data));
        }
    }
}
`,

    // === 数据层 (Model) ===
    'src/state/GridData.js': `/**
 * 网格数据模型
 * 纯数据，不包含 DOM
 */
export class GridData {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    }

    getCell(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
        return this.grid[r][c];
    }

    setCell(r, c, value) {
        this.grid[r][c] = value;
    }
    
    // 移除空洞，处理重力数据
    applyGravityLogic() {
        // ...
    }
}
`,

    'src/state/ScoreData.js': `/**
 * 全局游戏状态
 * 分数、目标列表、游戏状态
 */
export class ScoreData {
    constructor() {
        this.score = 0;
        this.targets = []; // { id, val, timer }
        this.isGameOver = false;
    }
    
    addScore(val) {
        this.score += val;
    }
}
`,

    // === 逻辑层 (Systems) ===
    'src/systems/SpawningSystem.js': `/**
 * 掉落生成系统
 * 包含：智能发牌算法、空列检测、高度均衡
 */
export class SpawningSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    update(dt) {
        // 检查是否需要生成新方块
    }

    spawn() {
        // 执行智能掉落逻辑
    }
}
`,

    'src/systems/MatchSystem.js': `/**
 * 匹配与消除系统
 * 包含：加减乘除运算判定、消除检查
 */
export class MatchSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    // 尝试匹配两个坐标
    attemptMatch(pos1, pos2) {
        // ...
        return isMatched;
    }
}
`,

    'src/systems/TargetSystem.js': `/**
 * 目标管理系统
 * 包含：目标倒计时更新、必解性校验算法
 */
export class TargetSystem {
    constructor(gridData, scoreData) {
        this.grid = gridData;
        this.score = scoreData;
    }

    update(dt) {
        // 更新所有目标的 timers
        // 移除过期目标
    }

    // 核心算法：全图扫描生成可行解
    generateFeasibleTarget() {
        // ...
    }
}
`,

    // === 视图层 (View) ===
    'src/view/GridView.js': `/**
 * 网格渲染器
 * 负责方块的 DOM 创建、更新位置
 */
export class GridView {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.blockMap = new Map(); // id -> domElement
    }

    render(gridData) {
        // 根据数据 diff 更新 DOM
    }
    
    createBlock(blockData) {
        // ...
    }
}
`,

    'src/view/HUDView.js': `/**
 * 界面渲染器 (Head-Up Display)
 * 分数、目标栏、进度条
 */
export class HUDView {
    updateScore(score) {
        // ...
    }

    updateTargets(targets) {
        // 渲染 5 个目标槽位和倒计时条
    }
}
`,

    'src/view/FX.js': `/**
 * 特效系统
 * 粒子爆炸、屏幕震动、浮动文字
 */
export class FXSystem {
    playExplosion(x, y, color) {
        // ...
    }

    showFloatingText(x, y, text) {
        // ...
    }
    
    triggerScreenShake() {
        // ...
    }
}
`,
    
    // 资源目录占位
    'assets/.gitkeep': ''
};

// === 脚本执行逻辑 ===

console.log(`🚀 开始初始化项目: ${ROOT_DIR}...`);

// 1. 创建根目录
if (!fs.existsSync(ROOT_DIR)) {
    fs.mkdirSync(ROOT_DIR);
} else {
    console.log(`⚠️ 目录 ${ROOT_DIR} 已存在，将在其中创建/覆盖文件...`);
}

// 2. 遍历并创建文件
Object.entries(fileStructure).forEach(([filePath, content]) => {
    const fullPath = path.join(ROOT_DIR, filePath);
    const dirName = path.dirname(fullPath);

    // 确保文件夹存在
    if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
    }

    // 写入文件
    fs.writeFileSync(fullPath, content);
    console.log(`✅ Created: ${filePath}`);
});

console.log(`
🎉 项目结构初始化完成！
---------------------------------------
📂 位置: ./${ROOT_DIR}
👉 下一步:
   1. cd ${ROOT_DIR}
   2. 启动一个本地服务器 (如 Live Server)
   3. 开始将逻辑迁移到各个模块中
---------------------------------------
`);