export class InputManager {
    constructor(containerId, eventBus) {
        this.container = document.getElementById(containerId);
        this.eventBus = eventBus;
        this.bindEvents();
    }

    bindEvents() {
        // Use event delegation
        this.container.addEventListener('click', (e) => {
            const block = e.target.closest('.block');
            if (block && block.dataset.row && block.dataset.col) {
                const r = parseInt(block.dataset.row);
                const c = parseInt(block.dataset.col);
                this.eventBus.emit('BLOCK_CLICKED', {r, c});
            }
        });
    }
}