import * as THREE from './three.module.js';

const stage=document.querySelector('#sculpture');
const renderer=new THREE.WebGLRenderer({canvas:stage.querySelector('canvas'),antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(36,1,.1,40);
camera.position.z=7.5;
const surface=new THREE.ShaderMaterial({
  vertexShader:`
    varying vec3 normalView;
    varying vec3 view;
    void main() {
      vec4 pos=modelViewMatrix*vec4(position,1.);
      normalView=normalMatrix*normal;
      view=-pos.xyz;
      gl_Position=projectionMatrix*pos;
    }`,
  fragmentShader:`
    varying vec3 normalView;
    varying vec3 view;
    void main() {
      vec3 n=normalize(normalView);
      vec3 eye=normalize(view);
      vec3 r=reflect(-eye,n);
      float edge=pow(1.-abs(dot(n,eye)),2.);
      float band=sin(5.*r.y+2.8*r.x+1.6*r.z);
      float shine=pow(abs(band),15.);
      float cyan=smoothstep(-.8,.9,r.x+.35*r.z);
      vec3 tint=mix(vec3(.84,.36,1.),vec3(.16,.94,1.),cyan);
      vec3 light=vec3(.035,.05,.17)+tint*(.19+.2*band+.68*edge);
      light+=pow(max(0.,r.y),4.)*tint*.64;
      light+=shine*mix(tint,vec3(1.),.62)*.73;
      light+=pow(1.-abs(dot(n,eye)),5.)*.8;
      gl_FragColor=vec4(light,1.);
    }`
});
const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(1.03,.36,320,54,2,3),surface);
scene.add(knot);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let running=!motion.matches;
let frame=0;
let visible=true;
let time=0;
let last=0;
let tilt=0;
function draw(now) {
  if (running && last) time+=Math.min(50,now-last)*.00024;
  last=now;
  knot.rotation.set(.36+tilt,.38+Math.sin(time)*.56,time-.58);
  renderer.render(scene,camera);
  if (visible && running) frame=requestAnimationFrame(draw);
}
function restart() {
  cancelAnimationFrame(frame);
  last=0;
  draw(performance.now());
}
const button=document.querySelector('#pause');
function update() {
  button.textContent=running?'Pause motion':'Play motion';
  restart();
}
button.onclick=()=>{running=!running;update();};
motion.onchange=()=>{running=!motion.matches;update();};
stage.onpointermove=e=>{
  if (running) tilt=(e.clientY-stage.getBoundingClientRect().top)/stage.clientHeight-.5;
};
new ResizeObserver(()=>{
  renderer.setSize(stage.clientWidth,stage.clientWidth,false);
  restart();
}).observe(stage);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart();}).observe(stage);
update();
stage.classList.add('ready');
button.hidden=false;

