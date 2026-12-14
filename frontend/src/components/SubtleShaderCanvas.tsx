import { useEffect, useRef } from 'react';

interface SubtleShaderCanvasProps {
  reducedMotion: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Lightweight, high-contrast silky liquid shader (fast 2-pass warp, zero lag)
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_resolution;

  void main() {
    vec2 st = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2((st.x - 0.5) * aspect, st.y - 0.5);

    vec2 m = vec2((u_mouse.x - 0.5) * aspect, (1.0 - u_mouse.y) - 0.5);
    float dist = length(p - m);
    float ripple = exp(-dist * 3.0) * 0.28 * sin(dist * 10.0 - u_time * 2.2);

    float t = u_time * 0.35;

    // Liquid domain warp using smooth trig harmonics (far faster than multi-octave FBM)
    vec2 q = p * 2.3;
    q.x += 0.45 * sin(q.y * 1.4 + t) + 0.22 * cos(q.x * 1.7 - t * 0.8);
    q.y += 0.45 * cos(q.x * 1.3 - t * 0.9) + 0.22 * sin(q.y * 1.6 + t * 1.1);

    float wave1 = sin(q.x * 1.8 + q.y * 1.1 + t + ripple * 4.0) * 0.5 + 0.5;
    float wave2 = cos(q.y * 2.1 - q.x * 1.4 - t * 0.75) * 0.5 + 0.5;
    float liquid = smoothstep(0.15, 0.92, wave1 * 0.6 + wave2 * 0.4);
    float crest = smoothstep(0.62, 0.96, wave1 * wave2 + abs(ripple) * 0.6);

    vec3 deepSlate = vec3(0.094, 0.071, 0.055);   // #18120E warm dark ground
    vec3 richOrange = vec3(0.918, 0.345, 0.047);  // #EA580C Lazismu orange
    vec3 brightAmber = vec3(0.984, 0.573, 0.235); // #FB923C luminous orange sheen
    vec3 warmGold = vec3(0.992, 0.729, 0.455);    // #FDBA74 sunlit highlight

    vec3 col = mix(deepSlate, richOrange, liquid * 0.90);
    col = mix(col, brightAmber, crest * 0.50);
    col += warmGold * 0.16 * smoothstep(0.72, 0.98, wave2 * (1.0 - wave1 * 0.35));

    // Soft edge vignette so typography stays crisp
    float vig = smoothstep(1.35, 0.2, length(p));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 0.90);
  }
`;

export function SubtleShaderCanvas({ reducedMotion, className = '' }: SubtleShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0.65, y: 0.38, tx: 0.65, ty: 0.38 });

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');

    // Render at ~0.45x internal resolution (max 640px wide) for silky-smooth 60fps performance
    const resize = () => {
      const targetW = Math.min(640, Math.max(160, Math.floor(canvas.clientWidth * 0.45)));
      const aspect = canvas.clientHeight / Math.max(canvas.clientWidth, 1);
      const targetH = Math.max(90, Math.floor(targetW * aspect));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      gl.viewport(0, 0, targetW, targetH);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseRef.current.tx = (e.clientX - rect.left) / rect.width;
      mouseRef.current.ty = (e.clientY - rect.top) / rect.height;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let isVisible = true;
    const start = performance.now();

    const render = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(timeLoc, (now - start) / 1000);
      gl.uniform2f(mouseLoc, m.x, m.y);
      gl.uniform2f(resLoc, canvas.width, canvas.height);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    // Pause WebGL completely when Hero scrolls out of viewport to eliminate scroll lag
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) startLoop();
        else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
