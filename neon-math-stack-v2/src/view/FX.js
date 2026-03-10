import { CONFIG } from '../config.js';

export class FXSystem {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    shakeBlock(element) {
        if(element) {
            element.style.transform += " translateX(5px)";
            setTimeout(() => {
                element.style.transform = element.style.transform.replace(" translateX(5px)", "");
            }, 100);
        }
    }

    playMatchFX(data) {
        // data.pos1, pos2
        // 在这里创建粒子
        // 简单起见，我们只添加 .exploding class 到原来的 DOM 上让 CSS 动画处理
        // 但因为 DOM 可能马上被重力移动，最好是新建独立的粒子 DOM
    }
}