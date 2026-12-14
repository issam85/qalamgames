// Start het spel. Kan het apparaat geen 3D tekenen (three.js heeft WebGL 2 nodig), dan komt er een
// kaart met een lantaarn die uit is, in plaats van een donker scherm.
function showNoGl() {
  document.body.classList.add('in-menu'); // geen balk en pauzeknop
  document.getElementById('nogl').hidden = false;
}

const gl = document.createElement('canvas').getContext('webgl2');
if (gl) {
  gl.getExtension('WEBGL_lose_context')?.loseContext(); // het spel maakt zijn eigen
  import('./game.js').catch((error) => {
    console.error(error);
    showNoGl();
  });
} else showNoGl();
