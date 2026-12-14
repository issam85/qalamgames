// Wat je hoort en ziet als er iets gebeurt in het spel (de gebeurtenissen uit game.js).
export function createHandler({ scene, fx, sound, showEnd }) {
  return function handle(e) {
    const at = e.who === undefined ? null : scene.pos(e.who);
    if (e.type === 'tick') sound.tick(e.n, e.p);
    else if (e.type === 'throw') sound.toss();
    else if (e.type === 'land') sound.catch();
    else if (e.type === 'go') sound.go();
    else if (e.type === 'over') showEnd();
    else if (e.type === 'early') fx.pop('✋ Te vroeg!', at.x, at.y - 120, '#ffd43b');
    else if (e.type === 'drop') {
      sound.oops();
      fx.pop('😬 Oeps!', at.x, at.y - 120, '#ff8a65');
    } else if (e.type === 'boom') {
      sound.boom();
      fx.boom(at.x, at.y - 44);
    }
  };
}
