"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

type Card = { id:string; title:string; eyebrow?:string; description?:string; image_url?:string; thumbnail_url?:string; accent?:string; accent_secondary?:string; icon?:string };
type Props = { cards:Card[]; active:number; onSelect:(n:number)=>void; enabled?:boolean; config?:Record<string,any> };

declare global { interface Window { THREE?: any } }

const CARD_ICON_PATHS:Record<string,string>={
  palette:"M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.4-2.2-.7-1.2 0-2.3 1.4-2.3H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z",
  code:"M8 8 4 12l4 4M16 8l4 4-4 4M14 5l-4 14",
  monitor:"M3 4h18v12H3zM8 20h8M12 16v4",
  chart:"M3 17l6-6 4 4 8-8M15 7h6v6",
  hotel:"M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3",
  health:"M12 4v16M4 12h16",
  sparkles:"m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l1 2.5 2.5 1-2.5 1L19 23l-1-2.5-2.5-1 2.5-1L19 16z",
  shopping:"M3 8h18l-2 12H5L3 8zM8 8a4 4 0 0 1 8 0",
  camera:"M3 7h4l2-3h6l2 3h4v13H3zM12 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  megaphone:"m3 11 18-6v14L3 13zM7 14l2 7h4l-2-6",
  globe:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
  layers:"m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"
};
function resolveCardIcon(card:Card){
  if(card.icon&&CARD_ICON_PATHS[card.icon])return CARD_ICON_PATHS[card.icon];
  const title=(card.title||"").toLowerCase();
  if(title.includes("hospital")||title.includes("hotel"))return CARD_ICON_PATHS.hotel;
  if(title.includes("health")||title.includes("clinic"))return CARD_ICON_PATHS.health;
  if(title.includes("graphic")||title.includes("design"))return CARD_ICON_PATHS.palette;
  if(title.includes("web"))return CARD_ICON_PATHS.monitor;
  if(title.includes("software"))return CARD_ICON_PATHS.code;
  if(title.includes("marketing")||title.includes("growth"))return CARD_ICON_PATHS.chart;
  return CARD_ICON_PATHS.sparkles;
}


export default function AnairaThreeCarousel({cards,active,onSelect,enabled=true,config={}}:Props){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const stageRef=useRef<HTMLDivElement>(null);
  const sceneApi=useRef<any>(null);
  const activeRef=useRef(active);
  const selectRef=useRef(onSelect);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{activeRef.current=active;sceneApi.current?.setActive(active)},[active]);
  useEffect(()=>{selectRef.current=onSelect},[onSelect]);
  const init=useCallback(()=>{
    const THREE=window.THREE,canvas=canvasRef.current,stage=stageRef.current;
    if(!THREE||!canvas||!stage||sceneApi.current||!enabled||!cards.length)return;
    let renderer:any;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"})}catch{return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0,0);
    if(THREE.SRGBColorSpace)renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.NoToneMapping;
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(Math.max(24,Math.min(55,Number(config.cameraFov)||36)),1,.1,80);
    const W=Math.max(2.6,Math.min(4.2,Number(config.cardWidth)||3.3)),H=Math.max(4.2,Math.min(6.2,Number(config.cardHeight)||5.2)),N=cards.length;
    const spacing=Math.max(1.7,Math.min(4,Number(config.cardSpacing)||2.65));
    const sideScale=Math.max(.45,Math.min(1,Number(config.sideScale)||.6));
    const activeScale=Math.max(.85,Math.min(1.25,Number(config.activeScale)||1.08));
    const sideAngle=Math.max(0,Math.min(1.2,Number(config.sideAngle)||.5));
    const cardDepth=Math.max(.2,Math.min(2.8,Number(config.cardDepth)||1.3));
    const platformRadius=Math.max(3,Math.min(6,Number(config.platformRadius)||4.7));
    const innerRingRadius=Math.max(2,Math.min(4.8,Number(config.innerRingRadius)||3.4));
    const cameraFov=Math.max(24,Math.min(55,Number(config.cameraFov)||36));
    camera.fov=cameraFov;camera.updateProjectionMatrix();
    const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
    const gx=glowCanvas.getContext('2d')!;const gr=gx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.3)');gr.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gr;gx.fillRect(0,0,128,128);
    const glowTexture=new THREE.CanvasTexture(glowCanvas);
    const rounded=(ctx:any,x:number,y:number,w:number,h:number,r:number)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()};
    const shape=(w:number,h:number,r:number)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
    const extrude=(w:number,h:number,r:number,d:number)=>new THREE.ExtrudeGeometry(shape(w,h,r),{depth:d,bevelEnabled:false,curveSegments:10});
    const makeGradient=(a:string,b:string)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!,g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,a);g.addColorStop(.45,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,256,256);const texture=new THREE.CanvasTexture(c);if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;return texture};
    const mutedAccent=(hex:string,factor=.42)=>new THREE.Color(hex).multiplyScalar(factor);
    const shineCanvas=document.createElement('canvas');shineCanvas.width=shineCanvas.height=256;const sx=shineCanvas.getContext('2d')!,sg=sx.createLinearGradient(0,0,70,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.9)');sg.addColorStop(1,'rgba(255,255,255,0)');sx.transform(1,0,-.5,1,170,0);sx.fillStyle=sg;sx.fillRect(0,0,70,256);const shineTexture=new THREE.CanvasTexture(shineCanvas);shineTexture.wrapS=THREE.RepeatWrapping;
    const reflectionCanvas=document.createElement('canvas');reflectionCanvas.width=4;reflectionCanvas.height=128;const reflectionContext=reflectionCanvas.getContext('2d')!;const reflectionGradient=reflectionContext.createLinearGradient(0,0,0,128);reflectionGradient.addColorStop(0,'#000');reflectionGradient.addColorStop(1,'#888');reflectionContext.fillStyle=reflectionGradient;reflectionContext.fillRect(0,0,4,128);const reflectionMask=new THREE.CanvasTexture(reflectionCanvas);
    const cardObjects:any[]=[];
    const drawCard=(obj:any)=>{const ctx=obj.canvas.getContext('2d')!,w=660,h=1040,card=obj.card,selected=obj.index===activeRef.current,F='800 23px "Plus Jakarta Sans",system-ui,sans-serif';ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.save();rounded(ctx,0,0,w,h,66);ctx.clip();const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#050706');bg.addColorStop(1,'#0b0d0b');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=2;rounded(ctx,7,7,w-14,h-14,60);ctx.stroke();ctx.textAlign='center';const iconPath=resolveCardIcon(card);ctx.save();ctx.translate(w/2-48,36);ctx.scale(4,4);ctx.lineWidth=1.6;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=config.cardIconColor||card.accent||'#ffb347';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.stroke(new Path2D(iconPath));ctx.restore();ctx.fillStyle=config.cardEyebrowColor||card.accent||'#ffb347';ctx.font=F;ctx.fillText((card.eyebrow||'ANAIRA SERVICES').toUpperCase().slice(0,55),w/2,180,590);ctx.fillStyle=config.cardTitleColor||'#ffffff';ctx.font=`700 ${selected?68:62}px Plus Jakarta Sans,system-ui,sans-serif`;const words=(card.title||'Service').split(/\s+/);const lines:string[]=[];let line='';words.forEach((word: string)=>{const next=line?line+' '+word:word;if(ctx.measureText(next).width>560&&line){lines.push(line);line=word}else line=next});if(line)lines.push(line);lines.slice(0,2).forEach((v,i)=>ctx.fillText(v,w/2,260+i*68));rounded(ctx,48,400,564,450,30);ctx.save();ctx.clip();const img=obj.image;if(img?.complete&&img.naturalWidth){const scale=Math.max(564/img.naturalWidth,450/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;ctx.drawImage(img,48+(564-iw)/2,400+(450-ih)/2,iw,ih)}else{const p=ctx.createLinearGradient(48,400,612,850);p.addColorStop(0,card.accent||'#ffb347');p.addColorStop(1,card.accent_secondary||'#ff4fa0');ctx.fillStyle=p;ctx.fillRect(48,400,564,450)}ctx.restore();rounded(ctx,48,900,564,100,50);ctx.lineWidth=4;ctx.strokeStyle=config.cardActionColor||card.accent||'#ffb347';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=selected?30:10;ctx.stroke();ctx.shadowBlur=0;ctx.textAlign='left';ctx.fillStyle=config.cardActionColor|| (selected?'#ffffff':(card.accent||'#ffb347'));ctx.font='800 34px Plus Jakarta Sans,system-ui,sans-serif';ctx.fillText(selected?'SELECTED':'EXPLORE',90,962);ctx.textAlign='right';ctx.fillText('↗',572,962);ctx.restore();obj.texture.needsUpdate=true};
    cards.forEach((card,index)=>{const group=new THREE.Group(),c1=card.accent||'#ffb347',c2=card.accent_secondary||'#ff4fa0';const edgeTone=mutedAccent(c1,Number(config.borderIntensity??.32)),rimTone1=mutedAccent(c1,Number(config.borderIntensity??.32)),rimTone2=mutedAccent(c2,Number(config.borderIntensity??.24));const edge=new THREE.Mesh(extrude(W+.16,H+.16,.4,.1),new THREE.MeshBasicMaterial({color:edgeTone}));edge.position.z=-.06;const rim=new THREE.Mesh(new THREE.ShapeGeometry(shape(W+.16,H+.16,.4),12),new THREE.MeshBasicMaterial({map:makeGradient('#'+rimTone1.getHexString(),'#'+rimTone2.getHexString())}));rim.position.z=.05;const body=new THREE.Mesh(extrude(W,H,.34,.16),new THREE.MeshBasicMaterial({color:0x0c0a07}));const cardCanvas=document.createElement('canvas');cardCanvas.width=1320;cardCanvas.height=2080;
      const texture=new THREE.CanvasTexture(cardCanvas);
      if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
      texture.minFilter=THREE.LinearFilter;
      texture.magFilter=THREE.LinearFilter;
      texture.generateMipmaps=false;
      texture.anisotropy=renderer.capabilities.getMaxAnisotropy();const face=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:texture,transparent:true}));face.position.z=.165;const shine=new THREE.Mesh(new THREE.PlaneGeometry(W-.14,H-.14),new THREE.MeshBasicMaterial({map:shineTexture,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));shine.position.z=.175;const reflection=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:texture,alphaMap:reflectionMask,transparent:true,opacity:.16,depthTest:true,depthWrite:false}));reflection.scale.y=-1;reflection.position.set(0,-(H+.9),.1);const sprite=(color:string,size:number[])=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:new THREE.Color(color),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.62}));m.scale.set(size[0],size[1],1);return m};const g1=sprite(c2,[11.5,12.5]),g2=sprite(c1,[8.5,9.5]);g1.position.z=-.55;g2.position.z=-.42;group.add(g1,g2,edge,rim,body,face,reflection,shine);scene.add(group);reflection.visible=false;const obj={group,card,index,canvas:cardCanvas,texture,face,reflection,stageReflection:null as any,shine,g1,g2,image:null as HTMLImageElement | null,body};cardObjects.push(obj);const image=new Image();image.crossOrigin='anonymous';image.onload=()=>{obj.image=image;drawCard(obj)};image.src=card.thumbnail_url||card.image_url||'';drawCard(obj)});
    if(document.fonts?.ready)document.fonts.ready.then(()=>{if(!disposed)cardObjects.forEach(drawCard)});
    const platform=new THREE.Group();platform.position.y=Number(config.platformY??-3.05);platform.visible=config.platformEnabled!==false;scene.add(platform);const initial=new THREE.Color(cards[activeRef.current]?.accent||'#ffb347');const mat=(opts:any={})=>new THREE.MeshBasicMaterial({color:initial,...opts});const disc=new THREE.Mesh(new THREE.CylinderGeometry(platformRadius,platformRadius+.2,.3,64),new THREE.MeshBasicMaterial({color:0x160a07}));const ringGlowMat=()=>new THREE.MeshBasicMaterial({color:initial,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false});const ring1Glow=new THREE.Mesh(new THREE.TorusGeometry(platformRadius+.05,.13,12,128),ringGlowMat()),ring2Glow=new THREE.Mesh(new THREE.TorusGeometry(innerRingRadius,.09,12,128),ringGlowMat());const ring1=new THREE.Mesh(new THREE.TorusGeometry(platformRadius+.05,.05,12,128),mat()),ring2=new THREE.Mesh(new THREE.TorusGeometry(innerRingRadius,.03,12,128),mat());ring1.rotation.x=ring2.rotation.x=ring1Glow.rotation.x=ring2Glow.rotation.x=Math.PI/2;ring1.position.y=ring2.position.y=.16;ring1Glow.position.y=ring2Glow.position.y=.15;const floorGlow=new THREE.Mesh(new THREE.PlaneGeometry(15,9),mat({map:glowTexture,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.72}));floorGlow.rotation.x=-Math.PI/2;floorGlow.position.y=.2;platform.add(disc,ring1Glow,ring2Glow,ring1,ring2,floorGlow);cardObjects.forEach((obj)=>{const mirror=new THREE.Mesh(new THREE.PlaneGeometry(W,H*.68),new THREE.MeshBasicMaterial({map:obj.texture,alphaMap:reflectionMask,transparent:true,opacity:Number(config.reflectionOpacity??.2),depthWrite:false,side:THREE.DoubleSide,blending:THREE.NormalBlending}));mirror.rotation.order='YXZ';mirror.rotation.set(-Math.PI/2,0,0,'YXZ');mirror.scale.y=-1;mirror.position.y=.158;mirror.renderOrder=1;platform.add(mirror);obj.stageReflection=mirror;});
    const particleCount=Math.max(0,Math.min(400,Number(config.particleCount??150))),pg=new THREE.BufferGeometry(),positions=new Float32Array(particleCount*3),vel:number[]=[];for(let i=0;i<particleCount;i++){positions[i*3]=(Math.random()-.5)*14;positions[i*3+1]=Math.random()*8-3;positions[i*3+2]=(Math.random()-.5)*6-1;vel.push(.004+Math.random()*.01)}pg.setAttribute('position',new THREE.BufferAttribute(positions,3));const particleMat=new THREE.PointsMaterial({map:glowTexture,size:.3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:initial,opacity:.85});scene.add(new THREE.Points(pg,particleMat));
    let mx=0,my=0,pos=activeRef.current,tgt=activeRef.current,raf=0,disposed=false,start=0;const liveAccent=new THREE.Color(cards[activeRef.current]?.accent||'#ffb347');const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();(camera as any).userData.z=(Number(config.cameraDistance)||11.8)+(w/h<1.1?(1.1-w/h)*9:0)};const observer=new ResizeObserver(resize);observer.observe(stage);resize();
    const animate=(time:number)=>{if(disposed)return;if(!start)start=time;const intro=Math.min(1,(time-start)/1200),ease=1-Math.pow(1-intro,3);pos+=(tgt-pos)*.085;cardObjects.forEach((obj)=>{const o=((obj.index-pos+N/2)%N+N)%N-N/2,abs=Math.abs(o),near=Math.min(abs,1),x=Math.sign(o)*(abs<1?abs*spacing:spacing+(abs-1)*1.55);let scale=Math.max(sideScale,activeScale-.27*abs)*(.7+.3*ease);if(abs>2)scale*=Math.max(0,(2.6-abs)/.6);obj.group.position.set(x,.2+Math.sin(time*.0014+obj.index*1.7)*.07,-Math.min(abs,2.5)*cardDepth);obj.group.scale.setScalar(scale);obj.group.visible=scale>.02;obj.group.rotation.y=-Math.max(-.9,Math.min(.9,o*sideAngle))+mx*.25*(1-near);obj.group.rotation.x=my*.2*(1-near);obj.g1.material.opacity=.28;obj.g2.material.opacity=.22;obj.face.material.color.setScalar(1);obj.shine.material.opacity=0;obj.reflection.material.opacity=0;if(obj.stageReflection){const mirror=obj.stageReflection;mirror.visible=obj.group.visible;mirror.position.set(obj.group.position.x,.158,obj.group.position.z+H*.34*obj.group.scale.x);mirror.rotation.set(-Math.PI/2,obj.group.rotation.y,0,'YXZ');mirror.scale.set(obj.group.scale.x,-obj.group.scale.x,obj.group.scale.x);mirror.material.opacity=Number(config.reflectionOpacity??.2)*Math.max(0,1-abs/2.8)}});shineTexture.offset.x=-((time*.00022)%1);liveAccent.set(cards[activeRef.current]?.accent||'#ffb347');ring1.material.color.lerp(liveAccent,.12);ring2.material.color.copy(ring1.material.color);floorGlow.material.color.copy(ring1.material.color);particleMat.color.copy(ring1.material.color);for(let i=0;i<particleCount;i++){positions[i*3+1]+=vel[i];if(positions[i*3+1]>5)positions[i*3+1]=-3}pg.attributes.position.needsUpdate=true;camera.position.set(mx*.7,.9-my*.35+(1-ease)*1.2,(camera as any).userData.z+(1-ease)*4);camera.lookAt(0,-.4,0);renderer.render(scene,camera);raf=requestAnimationFrame(animate)};
    const pointer=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=(e.clientY-r.top)/r.height*2-1};const click=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),ray=new THREE.Raycaster();ray.setFromCamera(v,camera);const hit=ray.intersectObjects(cardObjects.map(x=>x.body))[0];if(hit){const found=cardObjects.find(x=>x.body===hit.object);if(found)selectRef.current(found.index)}};canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerleave',()=>{mx=0;my=0});canvas.addEventListener('click',click);raf=requestAnimationFrame(animate);
    sceneApi.current={setActive:(n:number)=>{tgt=n;activeRef.current=n;cardObjects.forEach(drawCard)},destroy:()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener('pointermove',pointer);canvas.removeEventListener('click',click);scene.traverse((o:any)=>{o.geometry?.dispose?.();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach((m:any)=>{Object.values(m).forEach((v:any)=>v?.isTexture&&v.dispose());m.dispose?.()})}});renderer.dispose();sceneApi.current=null}};
  },[cards,enabled,config]);
  useEffect(()=>{if(loaded)init();return()=>sceneApi.current?.destroy()},[loaded,init]);
  return <><Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js" strategy="afterInteractive" onReady={()=>setLoaded(true)}/><div ref={stageRef} className={`anaira-three-stage ${loaded?"is-ready":""}`} aria-label="Interactive 3D service carousel"><canvas ref={canvasRef} className="anaira-three-canvas"/><div className="anaira-three-fallback" aria-hidden="true"/></div></>;
}
