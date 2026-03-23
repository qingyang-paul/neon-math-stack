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
        // Create particles here
        // For simplicity, we only add the .exploding class to the original DOM for CSS animation
        // But since the DOM may be moved by gravity immediately, it's better to create independent particle DOM elements
    }
}