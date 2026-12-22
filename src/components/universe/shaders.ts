export const surfaceVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vLocal = normalize(position);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const noise = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + 11.0;
      a *= 0.5;
    }
    return v;
  }
`;

export const planetFragment = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform float uBands;
  uniform float uSeed;
  uniform vec3 uSun;
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  ${noise}
  void main() {
    vec3 p = vLocal + uSeed;
    float land = fbm(p * 2.6 + fbm(p * 4.0) * 0.9);
    float stripes = 0.5 + 0.32 * sin(vLocal.y * 17.0 + fbm(p * 3.0) * 4.0) + 0.18 * sin(vLocal.y * 41.0);
    float h = mix(land, stripes, uBands);
    vec3 color = mix(uLow, uMid, smoothstep(0.34, 0.54, h));
    color = mix(color, uHigh, smoothstep(0.58, 0.8, h));

    vec3 n = normalize(vNormalW);
    vec3 toSun = normalize(uSun - vWorld);
    vec3 toEye = normalize(cameraPosition - vWorld);
    float day = smoothstep(-0.18, 0.75, dot(n, toSun));
    float rim = pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
    vec3 lit = color * (0.3 + 0.95 * day) + uHigh * rim * (0.08 + 0.55 * day);
    gl_FragColor = vec4(lit, 1.0);
    #include <colorspace_fragment>
  }
`;

export const sunFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  ${noise}
  void main() {
    float cells = fbm(vLocal * 5.0 + vec3(uTime * 0.05) + fbm(vLocal * 9.0 - uTime * 0.04));
    float facing = max(dot(normalize(vNormalW), normalize(cameraPosition - vWorld)), 0.0);
    vec3 color = mix(vec3(0.85, 0.16, 0.02), vec3(1.0, 0.56, 0.12), smoothstep(0.3, 0.55, cells));
    color = mix(color, vec3(1.0, 0.86, 0.5), smoothstep(0.52, 0.75, cells));
    color *= 0.72 + 0.45 * pow(facing, 0.6);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export const flatVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragment = /* glsl */ `
  uniform float uStrength;
  uniform vec3 uTint;
  varying vec2 vPos;
  void main() {
    float d = length(vPos) / 5.0;
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    float glow = max(pow(max(1.0 - d, 0.0), 3.2) + grain * 0.012 * step(d, 0.98), 0.0);
    gl_FragColor = vec4(uTint, glow * uStrength);
    #include <colorspace_fragment>
  }
`;

export const ringFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float bands = 0.55 + 0.3 * sin(r * 34.0) + 0.15 * sin(r * 83.0);
    float gap = smoothstep(0.0, 0.03, abs(r - 1.86));
    float edge = smoothstep(1.35, 1.42, r) * (1.0 - smoothstep(2.2, 2.3, r));
    gl_FragColor = vec4(uColor, bands * gap * edge * 0.85);
    #include <colorspace_fragment>
  }
`;

// Cada ponto da galáxia guarda raio, ângulo e altura. A placa de vídeo calcula a posição e o giro.
export const galaxyVertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uNear;
  uniform float uPixel;
  uniform float uArms;
  varying float vAlpha;
  varying float vMix;
  void main() {
    float r = aSeed.x;
    float arm = floor(aSeed.w * uArms) / uArms * 6.2831853;
    float angle = arm + r * 0.3 + aSeed.y - uTime * 0.12 / (0.6 + r * 0.12);
    vec3 p = vec3(cos(angle) * r, aSeed.z, sin(angle) * r);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;

    float twinkle = fract(aSeed.w * 91.7);
    gl_PointSize = clamp(uPixel * (0.6 + twinkle * twinkle * 1.9) * 92.0 / -view.z, 1.0, 5.0 * uPixel);
    vMix = smoothstep(0.5, 7.0, r);
    float opening = smoothstep(8.5, 13.0, r);
    vAlpha = (0.35 + 0.65 * twinkle) * (1.0 - 0.35 * smoothstep(4.0, 15.0, r)) * mix(1.0, opening * 0.75, uNear);
    vAlpha *= smoothstep(1.0, 7.0, -view.z);
  }
`;

export const galaxyFragment = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uArm;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vMix;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(mix(uCore, uArm, vMix), disc * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;
