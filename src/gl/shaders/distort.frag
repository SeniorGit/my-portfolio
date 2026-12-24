uniform sampler2D uTex;
uniform vec2 uPlane;
uniform vec2 uImage;
uniform vec2 uMouse;
uniform float uHover;
uniform float uVelocity;
uniform float uTime;
uniform float uReveal;
uniform float uZoom;
varying vec2 vUv;

// object-fit: cover
vec2 cover(vec2 uv) {
  float pa = uPlane.x / uPlane.y;
  float ia = uImage.x / uImage.y;
  vec2 r = vec2(min(pa / ia, 1.0), min(ia / pa, 1.0));
  return (uv - 0.5) * r + 0.5;
}

void main() {
  // zoom settles from 1.18 to 1 during the reveal
  vec2 uv = (vUv - 0.5) / uZoom + 0.5;

  // hover ripple radiating from the pointer
  vec2 d = uv - uMouse;
  d.x *= uPlane.x / uPlane.y;
  float dist = length(d);
  float ripple = sin(dist * 28.0 - uTime * 3.0) * exp(-dist * 5.0) * 0.012 * uHover;
  uv += normalize(d + 1e-5) * ripple;

  uv = cover(uv);

  // scroll velocity splits the colour channels slightly
  float split = abs(uVelocity) * 0.06;
  float r = texture2D(uTex, uv + vec2(split, 0.0)).r;
  vec4 g = texture2D(uTex, uv);
  float b = texture2D(uTex, uv - vec2(split, 0.0)).b;

  // reveal: wipe down from the top edge with a soft front
  float wipe = smoothstep(0.0, 0.08, uReveal * 1.08 - (1.0 - vUv.y));
  gl_FragColor = vec4(r, g.g, b, g.a * wipe);
}
