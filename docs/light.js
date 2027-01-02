'use strict';
/* The gap between two boards, drawn as light. One small fragment shader per canvas. */
const Light = (() => {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 size; uniform float ratio, mid, gap, power, heat, time;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y*ratio-gl_FragCoord.y)/ratio;
  float u=p.x/size.x, side=sign(p.y-mid), d=abs(p.y-mid)-gap*.5, reach=min(1.,size.y/900.);
  float q=(u-.36)/.42, lamp=.42+.58*exp(-q*q);
  float beam=.72+.56*noise(vec2(p.x*.013+side*9.,time*.16))*noise(vec2(p.x*.041-side*4.,time*.1+3.));
  vec3 white=mix(vec3(.78,.84,.92),vec3(1.,.965,.91),heat), near=mix(vec3(.42,.48,.56),vec3(1.,.56,.27),heat), far=mix(vec3(.16,.19,.24),vec3(.93,.13,.1),heat), deep=mix(vec3(.06,.07,.1),vec3(.36,.03,.12),heat);
  vec3 c=vec3(.031,.033,.04)+vec3(.016,.017,.021)*exp(-max(d,0.)/220.);
  float grain=.9+.2*noise(vec2(p.x*.7,p.y*3.1));
  float e=min(max(d,0.)/reach,700.);
  vec3 spill=near*.95*exp(-min(e/7.,40.))+far*.62*exp(-min(e/34.,40.))*beam+deep*.8*exp(-e/120.)*beam;
  c+=spill*lamp*power*grain;
  c+=white*exp(-min(e/1.1,40.))*.7*power*lamp;
  float inside=smoothstep(.7,-.7,d);
  vec3 core=white*(.9+.14*lamp)+vec3(.05)*noise(vec2(p.x*.02,time*.3));
  core=mix(core,near*1.05,.5*exp(clamp(d/5.,-40.,0.))*(1.-lamp*.5));
  c=mix(c,mix(vec3(.02),core,min(power*1.15,1.)),inside);
  c=c/(1.+max(max(c.r,c.g),c.b)*.06);
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)/180.;
  gl_FragColor=vec4(c,1.);
}`;
  function start(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (const n of ['size', 'ratio', 'mid', 'gap', 'power', 'heat', 'time']) u[n] = gl.getUniformLocation(program, n);
    return (s) => {
      const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, w, h); gl.uniform1f(u.ratio, ratio);
      for (const n of ['mid', 'gap', 'power', 'heat', 'time']) gl.uniform1f(u[n], s[n]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
  return { start };
})();
