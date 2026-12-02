// GLSL ES 3.00: the fragment shader in jnaose
// prototypes/print-raster/index.html at 5e8a66b, with jnao.se's
// positioning (uOrigin, uCanvas, uView), the tone blur as mip levels
// set per side at draw time (uMonoLod, uPhotoLod), uPress, and the
// clean "to" lookup at automatic LOD. uMode, uFadeStyle and uSettle
// are floats holding whole numbers. Function names match the
// prototype's. Positions are view CSS px, y down.

export const VERTEX_SHADER = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
out vec4 o;
// uOrigin: the canvas's top-left in the view (CSS px).
// uCanvas: the canvas backing store (device px). uView: the view.
uniform vec2 uOrigin, uCanvas, uView;
uniform float uDpr;
uniform sampler2D uPhoto, uMono;
// Placement in the view: offset.xy, size.zw (CSS px).
uniform vec4 uPhotoX, uMonoX;
uniform float uPhotoLod, uMonoLod;
// The light-dots dot-size sample's mip level.
uniform float uDotLod;
// 0 one ink, 1 CMYK, 2 light dots.
uniform float uMode;
uniform vec3 uInk, uPaper;
uniform float uPaperOpacity, uCell, uAngle;
uniform float uLo, uHi, uGamma, uGain;
uniform float uRough, uRoughScale, uGrain, uMottle, uSpecks, uMisreg;
uniform float uTime, uSweep, uPrint, uMerge, uSettle;
// 0 printed .. 1 clean photo.
uniform float uFade;
// 0 dissolve, 1 crossfade, 2 refine, 3 off.
uniform float uFadeStyle;
// 0 blank paper (uPaper) .. 1 printed.
uniform float uPress;

const float PI = 3.14159265;

// The screen cell spot() prints with, set first thing in main.
float gCell;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), u.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x),
    u.y
  );
}
float e3(float t) { t = 1. - clamp(t, 0., 1.); return 1. - t * t * t; }
float eio(float t) { t = clamp(t, 0., 1.); return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.; }

vec3 photoAt(vec2 p, float lod) {
  return textureLod(uPhoto, (p - uPhotoX.xy) / uPhotoX.zw, lod).rgb;
}
// The "to" at automatic LOD.
vec3 photoCleanAt(vec2 p) {
  return texture(uPhoto, (p - uPhotoX.xy) / uPhotoX.zw).rgb;
}
vec3 monoAt(vec2 p) {
  return texture(uMono, (p - uMonoX.xy) / uMonoX.zw).rgb;
}

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// Round-dot spot function: 0 at the cell centre, 1 at the corners.
float spot(vec2 p, float angle) {
  vec2 q = rot(angle) * p / gCell;
  return .5 - .25 * (cos(2. * PI * q.x) + cos(2. * PI * q.y));
}

// Ink edge noise, in CSS px.
float roughAt(vec2 p) {
  vec2 s = p / uRoughScale;
  return (vnoise(s / .7) - .5) * .6 + (vnoise(s / 2.2) - .5) * .4;
}

// 0..1 ink coverage of a plate whose tone needs 'dark' ink.
float plate(vec2 p, float angle, float dark) {
  float sp = spot(p, angle) + roughAt(p) * uRough * .5;
  float w = max(fwidth(sp), 1e-4);
  return clamp((dark - sp) / w + .5, 0., 1.) * step(.002, dark);
}

float specksAt(vec2 p, float seed) {
  vec2 cell = floor(p / 7.);
  float h = hash(cell + seed);
  if (h > uSpecks * .25) return 0.;
  vec2 ctr = (cell + vec2(hash(cell + seed + 3.1), hash(cell + seed + 7.7))) * 7.;
  float r = .4 + hash(cell + seed + 1.3) * 1.2;
  return clamp((r - distance(p, ctr)) * uDpr + .5, 0., 1.);
}

float toneDark(float lum) {
  float t = clamp((lum - uLo) / max(uHi - uLo, 1e-3), 0., 1.);
  float d = 1. - pow(t, uGamma);
  return clamp(d + uGain * 4. * d * (1. - d), 0., 1.);
}

float lumOf(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }

// Light dots: photo-coloured dots on a lattice at 45° about the view
// centre, swelling into the photo. rgb = the clean "to", a = coverage.
vec4 currentLook(vec2 p, float time) {
  vec2 c = uView * .5;
  vec2 d = p - c;
  const float k = .70710678;
  vec2 uv = vec2(d.x * k + d.y * k, -d.x * k + d.y * k) / uCell;
  vec2 base = floor(uv + .5);
  float cov = 0.;
  float diag = length(uView);
  float full = uCell * .72;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = (base + vec2(float(i), float(j))) * uCell;
    vec2 ctr = c + vec2(g.x * k - g.y * k, g.x * k + g.y * k);
    float t = time - length(ctr) / diag * uSweep;
    if (t <= 0.) continue;
    float ink = sqrt(lumOf(photoAt(ctr, uDotLod))) * .62 * uCell;
    float pr = e3(t / uPrint) * ink;
    float m = clamp((t - uSweep * .5) / uMerge, 0., 1.);
    float r = pr + (full - pr) * eio(m);
    if (r < .3) continue;
    cov = max(cov, clamp((r - distance(p, ctr)) * uDpr + .5, 0., 1.));
  }
  return vec4(photoCleanAt(p), cov);
}

// Ink per plate: x, y, z = C, M, Y (unused in one ink); w = K, or
// the single ink.
vec4 inkOf(vec3 c) {
  if (uMode == 0.) return vec4(0., 0., 0., toneDark(lumOf(c)));
  vec3 c3 = pow(clamp((c - uLo) / max(uHi - uLo, 1e-3), 0., 1.), vec3(uGamma));
  float k = 1. - max(max(c3.r, c3.g), c3.b);
  vec3 cmy = (1. - c3 - k) / max(1. - k, 1e-3);
  vec4 v = vec4(cmy, k);
  return clamp(v + uGain * 4. * v * (1. - v), 0., 1.);
}

void main() {
  vec2 p = uOrigin + vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y) / uDpr;
  // Refine: the screen shrinks towards the device pixel as the fade runs.
  gCell = uFadeStyle == 2. ? mix(uCell, max(.5 / uDpr, .25), pow(uFade, .6)) : uCell;
  float t = uTime - length(p) / length(uView) * uSweep;

  // 0 = home's mono photo, 1 = the colour photo.
  float r = t <= 0. ? 0. : e3(t / uPrint);
  vec3 monoClean = monoAt(p);
  vec3 photoClean = photoCleanAt(p);
  vec3 clean = mix(monoClean, photoClean, r);
  vec3 col;

  if (uMode == 2.) {
    vec4 c = currentLook(p, uTime);
    col = t <= 0. ? monoClean : mix(monoClean, c.rgb, c.a);
  } else {
    vec2 mt = (p - uMonoX.xy) / uMonoX.zw;
    vec4 ink = mix(
      inkOf(textureLod(uMono, mt, uMonoLod).rgb),
      inkOf(photoAt(p, uPhotoLod)),
      r
    );
    float mottle = 1. - uMottle * .55 * (vnoise(p / 38.) * .7 + vnoise(p / 9.) * .3);

    float grain = (vnoise(p / .8) * .55 + vnoise(p / 5.) * .3 + vnoise(p / 40.) * .15 - .5) * uGrain * .35;
    vec3 paper = clamp(uPaper * (1. + grain), 0., 1.);
    col = mix(clean, paper, uPaperOpacity);

    if (uMode == 0.) {
      col = mix(col, uInk, plate(p, radians(uAngle), ink.w) * mottle);
    } else {
      vec2 m = vec2(uMisreg);
      // uAngle sets the K plate; C, M and Y keep their offsets from it.
      float tilt = radians(uAngle - 45.);
      float cc = plate(p + m * vec2(.7, -.3), radians(15.) + tilt, ink.x) * mottle;
      float mm = plate(p + m * vec2(-.4, .6), radians(75.) + tilt, ink.y) * mottle;
      float yy = plate(p + m * vec2(.2, .5), tilt, ink.z) * mottle;
      float kk = plate(p, radians(uAngle), ink.w) * mottle;
      col *= mix(vec3(1.), vec3(0., .66, .93), cc);
      col *= mix(vec3(1.), vec3(.92, .08, .55), mm);
      col *= mix(vec3(1.), vec3(1., .93, .05), yy);
      col = mix(col, uInk, kk);
    }

    // Dust: paper-coloured flecks in the ink, ink-coloured specks on
    // the paper. specksAt prints a speck wherever hash(cell + seed) is
    // exactly 0, even at uSpecks 0.
    if (uSpecks > 0.) {
      col = mix(col, paper, specksAt(p, 11.) * uPaperOpacity);
      col = mix(col, uInk, specksAt(p + 3.5, 29.) * .8);
    }

    if (uSettle > .5) {
      // Merge: the clean "to" floods in through the screen after the sweep.
      float m = t <= 0. ? 0. : eio((t - uSweep * .5) / uMerge);
      col = mix(col, photoClean, max(plate(p, radians(uAngle) + .3, m * 1.05), step(1., m)));
    }
  }

  if (uFadeStyle == 0.) col = mix(col, clean, max(plate(p, radians(uAngle) + .3, uFade * 1.05), step(1., uFade)));
  else if (uFadeStyle == 1.) col = mix(col, clean, uFade);
  else if (uFadeStyle == 2.) col = mix(col, clean, smoothstep(.55, 1., uFade));
  col = mix(uPaper, col, max(plate(p, radians(uAngle) + .3, uPress * 1.05), step(1., uPress)));
  o = vec4(col, 1.);
}`
