export class Hud {
    private rightContainer: HTMLElement;
    private bottomContainer: HTMLElement;

    constructor(rightId: string, bottomId: string) {
        this.rightContainer = document.getElementById(rightId)!;
        this.bottomContainer = document.getElementById(bottomId)!;
    }

    updateStatus(state: any, _player: any) {
        this.rightContainer.innerHTML = `
      <h3>Status</h3>
      <div>Floor: ${state.floor}</div>
      <div>Level: ${state.plv}</div>
      <div>HP: ${state.hp} / ${state.getMaxHp()}</div>
      <div>MP: ${state.mp} / ${state.getMaxMp()}</div>
      <div>ATK: ${state.getAtk()}</div>
      <div>MATK: ${state.getMAtk()}</div>
      <div>DEF: ${state.getDef()}</div>
      <br>
      <div>Items:</div>
      ${Array.from(state.activeItems).map((i: any) => `<div>- ${i}</div>`).join('')}
    `;
    }

    log(msg: string, type: 'system' | 'damage' | 'heal' | 'item' = 'system') {
        const el = document.createElement('p');
        el.className = `log-entry ${type}`;
        el.innerText = msg;
        this.bottomContainer.appendChild(el);
        this.bottomContainer.scrollTop = this.bottomContainer.scrollHeight;
    }

    clearLog() {
        this.bottomContainer.innerHTML = '';
    }
}
