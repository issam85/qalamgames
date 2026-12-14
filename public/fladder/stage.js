// Het canvas: het logische speelveld passend op het scherm.
const canvas = document.getElementById('canvas');
export const ctx = canvas.getContext('2d');

export function fit({ w, h }) {
  const scale = Math.max(0.1, Math.min(innerWidth / w, innerHeight / h));
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.style.width = `${w * scale}px`;
  canvas.style.height = `${h * scale}px`;
  canvas.width = Math.round(w * scale * dpr);
  canvas.height = Math.round(h * scale * dpr);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}
