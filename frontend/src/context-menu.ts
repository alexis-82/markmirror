export interface ContextMenuItem {
    label: string;
    enabled: boolean;
    action(): void;
}

const MARGIN = 4;

/**
 * Menu del tasto destro. `itemsFor` riceve il bersaglio del clic e restituisce
 * le voci da mostrare: nessuna voce, nessun menu.
 */
export function initContextMenu(menu: HTMLElement, itemsFor: (target: Element) => ContextMenuItem[]): void {
    function close(): void {
        menu.hidden = true;
    }

    document.addEventListener('contextmenu', e => {
        const items = itemsFor(e.target as Element);
        if (!items.length) return;
        e.preventDefault();

        menu.replaceChildren(...items.map(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'context-item';
            btn.textContent = item.label;
            btn.disabled = !item.enabled;
            btn.setAttribute('role', 'menuitem');
            // mousedown annullato: il clic non sposta il focus e non perde la selezione.
            btn.addEventListener('mousedown', ev => ev.preventDefault());
            btn.addEventListener('click', () => {
                close();
                item.action();
            });
            return btn;
        }));

        menu.hidden = false;
        // Dimensioni note solo a menu visibile: resta dentro la finestra.
        menu.style.left = `${Math.max(MARGIN, Math.min(e.clientX, window.innerWidth - menu.offsetWidth - MARGIN))}px`;
        menu.style.top = `${Math.max(MARGIN, Math.min(e.clientY, window.innerHeight - menu.offsetHeight - MARGIN))}px`;
    });

    document.addEventListener('pointerdown', e => {
        if (!menu.hidden && !menu.contains(e.target as Node)) close();
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close();
    });
    document.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
}
