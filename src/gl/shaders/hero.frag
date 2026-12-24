uniform vec2 uRes;
uniform vec2 uMouse; // px from the field's bottom-left
uniform float uTime;
uniform vec3 uColor;
uniform float uBase; // resting opacity; higher on dark so the grid stays visible
varying vec2 vUv;

void main() {
  const float CELL = 36.0;
  vec2 g = vUv * uRes / CELL;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 c = (id + 0.5) * CELL;
  float near = smoothstep(240.0, 0.0, distance(c, uMouse));
  float wave = 0.5 + 0.5 * sin(uTime * 0.7 + id.x * 0.35 + id.y * 0.25);
  float radius = 0.05 + 0.03 * wave + 0.28 * near;
  float a = smoothstep(radius, radius - 0.05, length(f));
  gl_FragColor = vec4(uColor, a * (uBase + 0.7 * near));
}
