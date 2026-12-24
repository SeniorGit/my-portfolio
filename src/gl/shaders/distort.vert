uniform float uVelocity;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;
  // scroll velocity bends the plane: the middle leads, the edges lag
  p.y += sin(uv.x * 3.14159265) * uVelocity;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
