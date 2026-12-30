import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const M=(c,r,m=0,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
const frame=M(0x2b2e33,.38,.55,{clearcoat:.5,clearcoatRoughness:.3}),blk=M(0x17181a,.62),rub=M(0x222326,.88),steel=M(0xd4d7db,.22,1),silver=M(0xa9adb3,.34,.85),vinyl=M(0x1b1c1f,.46,0,{clearcoat:.25,clearcoatRoughness:.5}),scr=M(0x0b1a26,.1,0,{clearcoat:1,emissive:0x0d3247,emissiveIntensity:.7}),red=M(0xd3202c,.45),glow=M(0x9fe8ff,.3,0,{emissive:0x7fdcff,emissiveIntensity:.9});
const V=(x,y,z)=>new T.Vector3(x,y,z);
function mk(g,geo,m,p=[0,0,0],r=[0,0,0]){const o=new T.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const box=(g,m,s,p,r,rd=.02)=>mk(g,new RoundedBoxGeometry(...s,5,Math.min(rd,Math.min(...s)/2.01)),m,p,r);
const cyl=(g,m,r1,h,p,r,r2=r1)=>mk(g,new T.CylinderGeometry(r2,r1,h,64),m,p,r);
function bar(g,m,a,b,w=.05,d=w){a=V(...a);b=V(...b);const o=box(g,m,[w,a.distanceTo(b),d],a.clone().add(b).multiplyScalar(.5).toArray(),[0,0,0],.012);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function rod(g,m,a,b,r=.02){a=V(...a);b=V(...b);const o=cyl(g,m,r,a.distanceTo(b),a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
const tube=(g,m,pts,r=.025,c=false)=>mk(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),c,'catmullrom',.35),120,r,20,c),m);
const X=[Math.PI/2,0,0],Z=[0,0,Math.PI/2]; // X: axis along z ; Z: axis along x
function plate(g,r,t,z,x=0,y=0,m=rub){const pts=[[.026,-.5],[r*.32,-.5],[r*.36,-.3],[r*.76,-.3],[r*.8,-.5],[r*.97,-.5],[r,-.38],[r,.38],[r*.97,.5],[r*.8,.5],[r*.76,.3],[r*.36,.3],[r*.32,.5],[.026,.5]].map(p=>new T.Vector2(p[0],p[1]*t));mk(g,new T.LatheGeometry(pts,96),m,[x,y,z],X);cyl(g,steel,r*.2,t*1.04,[x,y,z],X)}
const B={
treadmill(g){
 box(g,frame,[1.75,.13,.78],[0,.15,0],[0,0,.03],.05);box(g,blk,[1.42,.02,.52],[-.12,.222,0],[0,0,.03]);
 for(const s of[-1,1]){box(g,silver,[1.6,.03,.1],[-.05,.232,s*.325],[0,0,.03],.012);bar(g,frame,[.7,.2,s*.37],[.52,1.2,s*.37],.1,.055);tube(g,blk,[[.56,1.13,s*.37],[.36,1.12,s*.37],[.14,1.05,s*.37],[.08,1.0,s*.37]],.026);cyl(g,blk,.05,.05,[-.78,.06,s*.3],X)}
 box(g,blk,[.42,.19,.7],[.72,.27,0],[0,0,-.06],.08);
 box(g,frame,[.09,.4,.84],[.53,1.3,0],[0,0,-.32],.04);box(g,scr,[.02,.27,.5],[.487,1.312,0],[0,0,-.32],.008);
 for(let i=0;i<5;i++)box(g,glow,[.006,.05+.03*((i*2)%4),.03],[.478,1.29,-.12+i*.06],[0,0,-.32],.002);
 bar(g,blk,[.42,1.1,-.36],[.42,1.1,.36],.05);box(g,red,[.03,.03,.07],[.4,1.13,0],[0,0,0],.012)},
bike(g){
 for(const x of[-.55,.55]){box(g,frame,[.09,.06,.56],[x,.05,0],[0,0,0],.02);for(const s of[-1,1])cyl(g,blk,.045,.05,[x,.045,s*.27],X)}
 bar(g,frame,[-.55,.08,0],[.55,.08,0],.08,.06);
 const fx=.36,fy=.42;cyl(g,silver,.3,.045,[fx,fy,0],X);mk(g,new T.TorusGeometry(.3,.028,20,120),steel,[fx,fy,0]);cyl(g,frame,.1,.07,[fx,fy,0],X);for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(g,blk,.035,.05,[fx+.19*Math.cos(a),fy+.19*Math.sin(a),0],X)}
 for(const s of[-1,1]){bar(g,frame,[.5,.1,s*.07],[fx,fy,s*.07],.05,.025);bar(g,frame,[fx,fy,s*.07],[.24,.9,s*.05],.05,.025)}
 bar(g,frame,[-.45,.1,0],[.27,.86,0],.085,.06);bar(g,frame,[-.02,.1,0],[-.34,.82,0],.08,.06);
 rod(g,steel,[-.33,.8,0],[-.4,1.0,0],.024);box(g,vinyl,[.3,.07,.17],[-.42,1.03,0],[0,0,.03],.035);box(g,vinyl,[.2,.055,.07],[-.24,1.035,0],[0,0,-.03],.027);
 rod(g,steel,[.24,.88,0],[.2,1.1,0],.026);
 for(const s of[-1,1])tube(g,blk,[[.2,1.12,0],[.2,1.12,s*.17],[.24,1.13,s*.22],[.42,1.2,s*.21],[.47,1.27,s*.19]],.02);
 box(g,scr,[.03,.12,.18],[.28,1.2,0],[0,0,-.4],.01);
 cyl(g,blk,.13,.05,[-.04,.4,.08],X);box(g,blk,[.5,.17,.045],[.15,.41,.09],[0,0,.03],.08);
 for(const s of[-1,1]){bar(g,silver,[-.04,.4,s*.13],[-.04+s*.13,.4-s*.11,s*.13],.035,.02);box(g,blk,[.11,.03,.1],[-.04+s*.13,.4-s*.11,s*.2],[0,0,0],.012)}},
bench(g){
 box(g,frame,[.09,.06,.62],[-.6,.05,0]);box(g,frame,[.09,.06,.46],[.62,.05,0]);bar(g,frame,[-.6,.07,0],[.62,.07,0],.08,.07);
 bar(g,frame,[.62,.06,0],[.36,.43,0],.07);bar(g,frame,[-.25,.08,0],[.05,.42,0],.07);bar(g,frame,[-.05,.42,0],[.62,.46,0],.07);
 box(g,vinyl,[.42,.1,.34],[.4,.52,0],[0,0,.06],.045);box(g,vinyl,[.98,.1,.32],[-.17,.93,0],[0,0,-1.0],.045);
 bar(g,frame,[.05,.48,0],[-.38,1.16,0],.06);bar(g,silver,[-.45,.1,0],[-.27,.92,0],.045);for(let i=0;i<5;i++)box(g,silver,[.03,.09,.09],[-.5+i*.09,.13,0],[0,0,.3],.006);
 for(const s of[-1,1]){cyl(g,rub,.055,.16,[.73,.52,s*.14],X);cyl(g,rub,.055,.16,[.76,.28,s*.14],X)}bar(g,frame,[.62,.5,0],[.77,.27,0],.045);rod(g,steel,[.73,.52,-.22],[.73,.52,.22],.014);rod(g,steel,[.76,.28,-.22],[.76,.28,.22],.014);
 for(const s of[-1,1])cyl(g,blk,.05,.035,[-.68,.06,s*.24],X)},
dumbbells(g){
 const one=(x,z,ry,s,y=0,rx=0)=>{const d=new T.Group();for(const e of[-1,1]){const h=mk(d,new T.CylinderGeometry(.15,.15,.2,6,1),rub,[e*.23,0,0],[0,0,Math.PI/2]);h.rotation.set(0,0,Math.PI/2);mk(d,new T.CylinderGeometry(.125,.15,.03,6),rub,[e*.345,0,0],[0,0,-e*Math.PI/2]);mk(d,new T.CylinderGeometry(.125,.15,.03,6),rub,[e*.115,0,0],[0,0,e*Math.PI/2]);cyl(d,steel,.07,.012,[e*.36,0,0],Z)}
  mk(d,new T.LatheGeometry([[.026,-.12],[.029,-.08],[.034,0],[.029,.08],[.026,.12]].map(p=>new T.Vector2(...p)),48),steel,[0,0,0],Z);d.children.forEach(c=>{if(c.geometry.type=='CylinderGeometry'&&c.geometry.parameters.radialSegments==6)c.rotateY(Math.PI/6)});d.scale.setScalar(s);d.position.set(x,.13*s+y,z);d.rotation.set(rx,ry,0);g.add(d)};
 one(-.02,-.3,.18,1.15);one(.06,.12,-.1,1);one(-.02,.44,.12,.74)},
kettlebell(g){
 const k=(x,z,s,m,ry)=>{const d=new T.Group();const p=[];for(let i=0;i<=60;i++){const a=-1.12+i/60*(Math.PI/2+1.12);p.push(new T.Vector2(Math.max(.0001,.2*Math.cos(a)),.2*Math.sin(a)*.97))}p.unshift(new T.Vector2(.0001,p[0].y));mk(d,new T.LatheGeometry(p,96),rub,[0,.18,0]);
  tube(d,rub,[[-.1,.3,0],[-.135,.4,0],[-.118,.49,0],[-.05,.525,0],[.05,.525,0],[.118,.49,0],[.135,.4,0],[.1,.3,0]],.028);for(const e of[-1,1])mk(d,new T.TorusGeometry(.031,.009,16,48),m,[e*.133,.41,0],[Math.PI/2,0,0]);
  cyl(d,steel,.075,.02,[0,.19,.193],X);d.scale.setScalar(s);d.rotation.y=ry;d.position.set(x,0,z);g.add(d)};
 k(-.3,-.12,1.15,red,.35);k(.16,.02,.95,silver,.3);k(.5,.2,.72,steel,.3)},
rack(g){
 for(const x of[-.5,.5])for(const z of[-.6,.6]){bar(g,frame,[x,0,z],[x,2.15,z],.075);for(let i=0;i<22;i++){cyl(g,silver,.011,.078,[x,.32+i*.078,z],X)}box(g,frame,[.18,.02,.16],[x,.012,z])}
 for(const z of[-.6,.6]){bar(g,frame,[-.5,.06,z],[.5,.06,z],.07);bar(g,frame,[-.5,2.12,z],[.5,2.12,z],.07);rod(g,steel,[-.56,.78,z],[.56,.78,z],.024)}
 bar(g,frame,[-.5,2.12,-.6],[-.5,2.12,.6],.07);bar(g,frame,[-.5,.06,-.6],[-.5,.06,.6],.07);rod(g,steel,[.5,2.12,-.6],[.5,2.12,.6],.02);
 for(const z of[-.6,.6]){box(g,red,[.13,.05,.075],[.59,1.28,z]);box(g,red,[.025,.13,.075],[.65,1.33,z])}
 rod(g,steel,[.605,1.33,-1.08],[.605,1.33,1.08],.015);for(const s of[-1,1]){rod(g,steel,[.605,1.33,s*.72],[.605,1.33,s*1.1],.026);plate(g,.225,.06,s*.79,.605,1.33);plate(g,.225,.06,s*.86,.605,1.33)}
 for(const z of[-.6,.6]){rod(g,steel,[-.5,.45,z],[-.5,.45,z+Math.sign(z)*.22],.024);plate(g,.2,.05,z+Math.sign(z)*.09,-.5,.45);plate(g,.2,.05,z+Math.sign(z)*.15,-.5,.45)}},
plates(g){
 const cs=[0xc8202b,0x1c4fb8,0xf0b90b,0x1f8a4c].map(c=>M(c,.6));let n=0;const p=(r,x,z,ry,t=.075)=>{const d=new T.Group();plate(d,r,t,0,0,0,cs[n++]);d.position.set(x,r,z);d.rotation.y=ry;d.rotation.x=0;g.add(d)};
 p(.45,-.12,-.24,.12);p(.36,.12,-.02,.12);p(.27,.3,.18,.12,.07);p(.19,.44,.36,.12,.06)},
multigym(g){
 box(g,frame,[1.35,.07,.09],[0,.05,0]);for(const x of[-.55,.55])box(g,frame,[.09,.07,.8],[x,.05,0]);
 bar(g,frame,[-.55,.05,0],[-.55,2.05,0],.09);bar(g,frame,[-.12,.05,0],[-.12,2.05,0],.09);bar(g,frame,[-.58,2.05,0],[.38,2.12,0],.08);
 for(let i=0;i<13;i++)box(g,i%2?blk:rub,[.27,.054,.42],[-.335,.18+i*.06,0],[0,0,0],.008);for(const s of[-1,1])rod(g,steel,[-.335,.08,s*.13],[-.335,2.02,s*.13],.012);
 for(const s of[-1,1])box(g,silver,[.36,1.0,.012],[-.335,.62,s*.27],[0,0,0],.03);
 box(g,vinyl,[.09,.72,.3],[-.02,1.08,0],[0,0,.05],.04);box(g,vinyl,[.42,.09,.36],[.23,.55,0],[0,0,0],.04);bar(g,frame,[-.12,.45,0],[.42,.48,0],.07);bar(g,frame,[.42,.48,0],[.42,.06,0],.07);
 cyl(g,blk,.07,.03,[.34,2.02,0],X);cyl(g,blk,.07,.03,[-.335,1.98,0],X);rod(g,steel,[.4,2.02,0],[.4,1.76,0],.006);tube(g,steel,[[.36,1.62,-.52],[.4,1.74,-.4],[.4,1.76,0],[.4,1.74,.4],[.36,1.62,.52]],.015);for(const s of[-1,1])rod(g,blk,[.362,1.625,s*.51],[.395,1.725,s*.41],.022);
 bar(g,frame,[-.12,1.72,-.42],[-.12,1.72,.42],.07);for(const s of[-1,1]){bar(g,frame,[-.05,1.72,s*.42],[.12,1.12,s*.42],.055);box(g,vinyl,[.07,.3,.12],[.16,1.18,s*.42],[0,0,.25],.03);rod(g,blk,[.12,1.28,s*.42],[.36,1.3,s*.42],.02)}
 for(const s of[-1,1])cyl(g,rub,.055,.18,[.5,.28,s*.14],X);bar(g,frame,[.43,.46,0],[.5,.27,0],.045)}
};
const cams={treadmill:[-.62,.42,1],bike:[.42,.22,1],bench:[.5,.36,1],dumbbells:[.45,.62,1],kettlebell:[.1,.3,1],rack:[.85,.24,1],plates:[.42,.24,1],multigym:[.72,.22,1]};
window.shot=(name)=>{const R=window.R||(window.R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));R.setSize(1100,1100);R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;R.setClearColor(0,0);
 const S=new T.Scene();S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.95;const g=new T.Group();B[name](g);S.add(g);
 const bb=new T.Box3().setFromObject(g),c=bb.getCenter(V(0,0,0)),sp=bb.getSize(V(0,0,0)).length()/2;
 const k=new T.DirectionalLight(0xffffff,2.6);k.position.set(c.x-.9,7.5,c.z+1.3);k.target.position.copy(c);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});k.shadow.radius=9;k.shadow.blurSamples=22;k.shadow.bias=-.0006;S.add(k,k.target);
 const rim=new T.DirectionalLight(0xdfeaff,1.8);rim.position.set(3,2.5,-3);S.add(rim);
 const f=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.34}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;S.add(f);
 const C=new T.PerspectiveCamera(24,1,.1,50),d=V(...cams[name]).normalize();C.position.copy(c).addScaledVector(d,sp/Math.sin(12*Math.PI/180)*.96);C.lookAt(c);R.render(S,C);return R.domElement.toDataURL('image/png')};
