import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Root occurrences in the Mark 1 CAD export. Offsets are in world metres.
const assemblies: Record<string, [string,number,number,number]> = {
  cad_1:['feet',-.076,-.124,.055], cad_23:['feet',.076,-.124,.055],
  cad_3:['hands',-.204,-.064,.06], cad_10:['hands',.204,-.064,.06],
  cad_46:['arms',.16,.092,0], cad_292:['arms',-.16,.092,0],
  cad_169:['legs',.076,-.055,0], cad_413:['legs',-.076,-.055,0],
  cad_17:['partition',0,.049,-.127], cad_19:['torso',0,.032,0],
  cad_21:['front',0,.048,.185], cad_167:['back',0,.07,-.234],
  cad_25:['waist',0,-.029,0], cad_44:['battery',0,-.032,-.227],
  cad_290:['case',0,-.089,-.23], cad_245:['neck',0,.166,0],
  cad_280:['cover',0,.257,0],
};
const ease=(v:number)=>T.MathUtils.smoothstep(v,0,1);

export async function createXerxes(canvas:HTMLCanvasElement,url="/xerxes.glb",nodes:Record<string,string>={}){
  const {scene:cad}=await new GLTFLoader().loadAsync(url);
  cad.updateMatrixWorld(true);
  // Keep calibrated offsets for Mark 1. Other exports use their own bounds and hierarchy.
  const custom=Object.keys(nodes).length>0 || !Object.keys(assemblies).every(id=>cad.getObjectByName(id));
  const bounds=new T.Box3().setFromObject(cad);
  const span=bounds.getSize(new T.Vector3()).length();
  if(!span || !Number.isFinite(span))throw Error('Empty assembly');
  const normalize=new T.Matrix4().makeScale(.55/span,.55/span,.55/span)
    .multiply(new T.Matrix4().makeTranslation(...bounds.getCenter(new T.Vector3()).negate().toArray()));
  const bindings=new Map<string,string>();
  for(const [key,list] of Object.entries(nodes)){
    for(const node of list.split(',').map(n=>n.trim()).filter(Boolean))bindings.set(node,key);
  }
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,12);
  scene.add(new T.HemisphereLight(0xfffbf7,0x9e91c4,1.22));
  for(const [x,y,z,intensity] of [[4,6,3,1.7],[-4,1,2,.68],[-2,3,-5,1.8]]){
    const light=new T.DirectionalLight(0xffffff,intensity);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const groups=new Map<string,T.BufferGeometry[]>();
  const layout=new Map(Object.entries(assemblies));
  const materials=new Map<string,T.MeshStandardMaterial>();
  cad.traverse(obj=>{
    if(!(obj instanceof T.Mesh))return;
    let owner:T.Object3D|null=obj;
    if(custom){
      while(owner && !bindings.has(owner.userData.name) && !bindings.has(owner.name)
        && !Object.hasOwn(assemblies,owner.name))owner=owner.parent;
      const id=obj.uuid;
      const key=owner ? bindings.get(owner.userData.name) || bindings.get(owner.name) || assemblies[owner.name]?.[0] : '';
      const g=obj.geometry.clone().applyMatrix4(obj.matrixWorld).applyMatrix4(normalize);
      const center=new T.Box3().setFromObject(owner || obj).getCenter(new T.Vector3()).applyMatrix4(normalize);
      const offset=center.clone().multiplyScalar(.9).addScaledVector(center.clone().normalize(),.05);
      layout.set(id,[key || '',offset.x,offset.y,offset.z]);
      groups.set(id,[g]);
      const mat=obj.material;
      materials.set(id,mat.isMeshStandardMaterial ? mat.clone() :
        new T.MeshStandardMaterial({color:mat.color,map:mat.map,side:T.DoubleSide}));
      return;
    }
    while(owner && !assemblies[owner.name])owner=owner.parent;
    if(!owner)return;
    const g=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
    const color=obj.material.color as T.Color;
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    if(!groups.has(owner.name))groups.set(owner.name,[]);
    groups.get(owner.name)!.push(g);
  });
  if(!groups.size){renderer.dispose();throw Error('No mesh found')}
  const parts=Array.from(groups,([id,geos])=>{
    const [key,x,y,z]=layout.get(id)!;
    const geometry=custom ? geos[0] : mergeGeometries(geos);
    if(!custom)geos.forEach(g=>g.dispose());
    const mesh=new T.Mesh(geometry,materials.get(id) || new T.MeshStandardMaterial({
      vertexColors:true,flatShading:true,roughness:.47,metalness:.1,side:T.DoubleSide
    }));
    mesh.name=key;
    scene.add(mesh);
    geometry.computeBoundingBox();
    const anchor=geometry.boundingBox!.getCenter(new T.Vector3());
    const offset=new T.Vector3(x,y,z);
    const guide=new T.Line(new T.BufferGeometry().setFromPoints([anchor,anchor.clone().add(offset)]),
      new T.LineDashedMaterial({color:0x8873b5,dashSize:.006,gapSize:.005,transparent:true,depthWrite:false}));
    guide.computeLineDistances();
    scene.add(guide);
    return {mesh,offset,guide,key,anchor};
  });
  cad.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}});
  let aspect=1;
  function resize(w:number,h:number){
    aspect=w/h;
    renderer.setSize(w,h,false);
  }
  function draw(progress:number,yaw:number,pitch:number,zoom:number,active=''){
    const p=ease(progress);
    const center=new T.Vector3(0,custom ? 0 : -.056+.056*p,0);
    const height=custom ? (.64+.62*p)/Math.min(1,aspect)/zoom : Math.max(.685+.437*p,(.47+.55*p)/aspect)/zoom;
    camera.left=-height*aspect/2;camera.right=-camera.left;
    camera.top=height/2;camera.bottom=-camera.top;
    camera.position.setFromSphericalCoords(3,Math.PI/2-pitch,yaw).add(center);
    camera.lookAt(center);camera.updateProjectionMatrix();
    for(const {mesh,guide,offset,key} of parts){
      const delay=['front','back','cover','hands','feet'].includes(key)?0:.13;
      mesh.position.copy(offset).multiplyScalar(ease((progress-delay)/.87));
      mesh.material.emissive.setHex(active && active===key?0x582098:0);
      guide.visible=progress>.68;
      guide.material.opacity=.44*ease((progress-.68)/.32);
    }
    renderer.render(scene,camera);
  }
  function pick(x:number,y:number){
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(x,y),camera);
    return ray.intersectObjects(parts.map(p=>p.mesh),false)[0]?.object.name;
  }
  function dispose(){
    parts.forEach(({mesh,guide})=>{mesh.geometry.dispose();mesh.material.dispose();guide.geometry.dispose();guide.material.dispose()});
    renderer.dispose();
  }
  function label(key:string){
    const part=parts.find(p=>p.key===key)!;
    return part.anchor.clone().add(part.mesh.position).project(camera);
  }
  return {resize,draw,pick,dispose,label};
}
