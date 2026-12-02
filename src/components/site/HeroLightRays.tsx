import { useEffect, useRef } from "react";

/**
 * Zero-dependency WebGL port of CV2Web's ArpeggioLightRays shader.
 * Renders animated volumetric light rays behind the shrinking hero stage.
 */

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

uniform vec2  u_resolution;
uniform float u_time;
uniform vec4  u_color1;
uniform vec4  u_color2;
uniform float u_intensity;
uniform float u_rays;
uniform float u_reach;
uniform vec2  u_rayPos1;
uniform vec2  u_rayPos2;

float rayStrength(
    vec2  raySource,
    vec2  rayRefDir,
    vec2  coord,
    float seedA,
    float seedB,
    float speed
) {
    vec2  toCoord   = coord - raySource;
    float cosAngle  = dot(normalize(toCoord), rayRefDir);
    float diagonal  = length(u_resolution);

    float angular = clamp(
        (0.45 + 0.15 * sin( cosAngle * seedA + u_time * speed)) +
        (0.30 + 0.20 * cos(-cosAngle * seedB + u_time * speed)),
        u_reach, 1.0
    );
    float radial = clamp(
        (diagonal - length(toCoord)) / diagonal,
        u_reach, 1.0
    );
    return angular * radial;
}

void main() {
    vec2  coord = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
    float speed = u_rays * 10.0;

    float s1 = rayStrength(
        u_rayPos1, normalize(vec2(1.0, -0.116)), coord,
        36.2214 * speed, 21.11349 * speed, 1.5 * speed
    );
    float s2 = rayStrength(
        u_rayPos2, normalize(vec2(1.0,  0.241)), coord,
        22.39910 * speed, 18.0234 * speed, 1.1 * speed
    );

    float brightness  = u_reach - (coord.y / u_resolution.y);
    float attenuation = clamp(brightness + 0.5 + u_intensity, 0.0, 1.0);

    float a1 = s1 * attenuation * u_color1.a;
    float a2 = s2 * attenuation * u_color2.a;

    vec3  blended      = u_color1.rgb * a1 + u_color2.rgb * a2;
    float blendedAlpha = a1 + a2 * (1.0 - a1);
    vec3  finalRGB     = blended / max(blendedAlpha, 0.0001);

    gl_FragColor = vec4(finalRGB * blendedAlpha, blendedAlpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function HeroLightRays({
  opacity = 0.65,
  speed = 1.0,
  intensity = 35,
  density = 25,
  reach = 40,
  origin = 78,
}: {
  opacity?: number;
  speed?: number;
  intensity?: number;
  density?: number;
  reach?: number;
  origin?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "default",
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uColor1 = gl.getUniformLocation(program, "u_color1");
    const uColor2 = gl.getUniformLocation(program, "u_color2");
    const uIntensity = gl.getUniformLocation(program, "u_intensity");
    const uRays = gl.getUniformLocation(program, "u_rays");
    const uReach = gl.getUniformLocation(program, "u_reach");
    const uRayPos1 = gl.getUniformLocation(program, "u_rayPos1");
    const uRayPos2 = gl.getUniformLocation(program, "u_rayPos2");

    const remap = (val: number, inMin: number, inMax: number, outMin: number, outMax: number) =>
      outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);

    // Warm brass (#A88A4E) & warm linen (#F2ECE1) volumetric rays matching our OVELLE palette
    gl.uniform4f(uColor1, 0.78, 0.65, 0.40, 0.85);
    gl.uniform4f(uColor2, 0.95, 0.92, 0.88, 0.7);
    gl.uniform1f(uIntensity, remap(intensity, 0, 100, 0, 0.5));
    gl.uniform1f(uRays, remap(density, 0, 100, 0, 0.3));
    gl.uniform1f(uReach, remap(reach, 0, 100, 0, 0.5));

    let width = 1;
    let height = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = parent?.clientWidth || window.innerWidth;
      const cssH = parent?.clientHeight || window.innerHeight;
      width = Math.max(1, Math.round(cssW * dpr));
      height = Math.max(1, Math.round(cssH * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
      gl.uniform2f(uRayPos1, (origin / 100) * width, -0.4 * height);
      gl.uniform2f(uRayPos2, (origin / 100 + 0.02) * width, -0.5 * height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const delta = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta * speed * 0.8;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [speed, intensity, density, reach, origin]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity,
      }}
    />
  );
}
