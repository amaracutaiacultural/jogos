import { settings } from './settings';
const FS = `precision mediump float; uniform vec2 r; uniform float t, q, end;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.y; vec2 p=uv*5.;
 float depth=fbm(uv*1.7+vec2(t*.008,0.));
 float w1=fbm(p+vec2(t*.11,t*.05)+fbm(p*.7-t*.04)*1.6);
 float w2=fbm(p*2.1-vec2(t*.09,-t*.13));
 vec3 c=mix(vec3(.012,.07,.13),vec3(.02,.22,.30),depth);
 c+=vec3(.03,.16,.19)*smoothstep(.45,.85,w1);
 if(q>.5){ float cr=pow(1.-abs(w1-w2),14.); c+=vec3(.10,.42,.45)*cr*.28;
   float foam=smoothstep(.72,.86,w1*w2*1.9); c+=vec3(.5,.7,.72)*foam*.18; }
 if(q>1.5){ float g=pow(max(0.,n(p*5.+vec2(t*.6,-t*.4))*w1*1.7-.55),3.); c+=vec3(.9,.95,.85)*g*4.;
   float fog=fbm(uv*2.+vec2(t*.025,t*.006)); c=mix(c,vec3(.35,.48,.55),smoothstep(.55,.95,fog)*.22); }
 c+=vec3(.10,.07,.02)*max(0.,1.-distance(gl_FragCoord.xy/r,vec2(.8,1.05)));
 c*=1.-.45*pow(distance(gl_FragCoord.xy/r,vec2(.5)),2.);
 c=mix(c,c*vec3(1.25,.8,.75),end);
 gl_FragColor=vec4(c,1.);}`;
export const ocean = { intensity: 0 };
export function startOcean(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' }); if (!gl) return;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  let last = 0;
  const frame = (ms: number) => {
    requestAnimationFrame(frame);
    const q = settings.quality, fps = q === 'alta' ? 40 : q === 'media' ? 30 : q === 'baixa' ? 15 : 8;
    if (document.hidden || ms - last < 1000 / fps) return; last = ms;
    const scale = q === 'alta' ? 0.7 : q === 'media' ? 0.55 : 0.4;
    const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(u('r'), w, h); gl.uniform1f(u('t'), settings.motion ? ms / 1000 : 3);
    gl.uniform1f(u('q'), q === 'alta' ? 2 : q === 'media' ? 1 : 0); gl.uniform1f(u('end'), ocean.intensity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(frame);
}
