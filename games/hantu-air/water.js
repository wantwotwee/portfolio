import * as T from './three.js'
export function riverSurface(scene,renderer,cam,boat,light,low,portrait){
 const mirror=new T.PerspectiveCamera()
 const target=new T.WebGLRenderTarget(640,360)
 const matrix=new T.Matrix4()
 const waves=Array.from({length:5},()=>new T.Vector3(0,0,-10))
 let index=0
 const pixels=new Uint8Array(256*256)
 for(let i=0;i<pixels.length;i++)pixels[i]=Math.random()*255
 const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
 noise.generateMipmaps=true;noise.needsUpdate=true
 const uniforms={portrait:{value:portrait},spirit:{value:new T.Vector3()},presence:{value:0},burn:{value:0},
  reflected:{value:target.texture},grain:{value:noise},matrixR:{value:matrix},
  lamp:{value:light.position},beam:{value:new T.Vector3()},lit:{value:1},splashes:{value:waves},
  craft:{value:boat.position},heading:{value:0},speed:{value:0},clock:{value:0}}
 const water=new T.Mesh(new T.PlaneGeometry(280,280).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms,
  vertexShader:`
   varying vec3 pos;
   void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
  `,fragmentShader:`
   varying vec3 pos;
   uniform sampler2D reflected,grain,portrait;
   uniform vec3 spirit;
   uniform float presence,burn;
   uniform mat4 matrixR;
   uniform vec3 craft, lamp, beam, splashes[5];
   uniform float clock,speed,heading,lit;
   float n(vec2 p){return texture2D(grain,p/256.).r-.5;}
   void main(){
    float t=clock;
    vec2 q=pos.xz-craft.xz;
    vec2 b=mat2(cos(heading),sin(heading),-sin(heading),cos(heading))*q;
    if(abs(b.x)<.55*(1.-pow(clamp(abs(b.y)/2.55,0.,1.),1.55))&&abs(b.y)<2.55)discard;
    vec3 view=normalize(cameraPosition-pos);
    float d=length(cameraPosition-pos);
    vec2 p=pos.xz;
    vec2 a=p*vec2(3.3,8.)+vec2(t*.9,-t*1.7);
    float h=n(a)+.41*n(2.3*a+t*2.)+.22*n(5.2*a-t*4.);
    float j=n(a.yx*.84+t*.6)+.35*n(a*3.-t);
    float wave=sin(p.y*7.+p.x*1.4+t*2.2+j)*.28+sin(p.x*4.-p.y*11.+t*1.6)*.14;
    float wake=abs(b.x)-(.25+(b.y+2.6)*.46);
    float rim=exp(-abs(wake)*4.)*smoothstep(-2.9,-1.8,b.y)*speed;
    float foam=0.;
    for(int i=0;i<5;i++){
     float age=t-splashes[i].z;
     if(age>=0.&&age<2.2){
      float radius=distance(p,splashes[i].xy);
      float delta=radius-age*1.24;
      float k=exp(-abs(delta)*6.)*(1.-age/2.2);
      wave+=sin(delta*27.)*k*2.;
      foam+=k*(.35+h*.3);
     }
    }
    wave+=rim*sin(23.*wake+3.*h)*1.8;
    vec3 normal=normalize(vec3(j*.105,1.,(h+wave)*.115));
    vec4 uv4=matrixR*vec4(pos,1.);
    vec2 uv=uv4.xy/uv4.w*.5+.5;
    vec2 distortion=normal.xz*vec2(.17,.56)*(.48+.52*smoothstep(0.,6.,d));
    vec3 reflection=texture2D(reflected,clamp(uv+distortion,.002,.998)).rgb;
    float fresnel=pow(1.-max(dot(view,normal),0.),3.);
    vec3 col=mix(vec3(.002,.018,.031),reflection, .33+.61*fresnel);
    vec3 ray=reflect(-view,normal);
    float shimmer=pow(max(dot(ray,normalize(vec3(.105,.316,-1.))),0.),460.);
    col+=vec3(.32,.68,1.)*(shimmer*2.3+(.018+.025*wave)*max(0.,h));
    vec3 toLamp=pos-lamp;
    float torch=smoothstep(.946,.997,dot(normalize(toLamp),beam))*lit;
    col+=torch*vec3(.23,.49,.45)*(.46+.52*h+.28*j)/(1.+.025*dot(toLamp,toLamp));
    col+=vec3(.32,.63,.78)*(max(0.,foam)+rim*max(0.,h+.18)*.55);
    col+=vec3(1.,.36,.046)*.085*exp(-length(b-vec2(-.34,-1.52))*1.8)*(.9+h);
    if(presence>.005){
     // Project the refracted sight line onto the submerged face.
     vec3 dir=normalize(spirit-cameraPosition);
     vec3 right=normalize(cross(dir,vec3(0.,1.,0.)));
     vec3 up=cross(right,dir);
     vec3 offset=cameraPosition-spirit-view*distance(spirit,cameraPosition)/max(.01,dot(-view,dir));
     vec2 st=vec2(dot(offset,right),dot(offset,up))/.67;
     float r=length(st);
     if(r<.55){
      st+=vec2(h,j)*(.008+.034*r)+.018*r*sin(13.*st.yx+t*1.9);
      vec3 skin=texture2D(portrait,.5+st).rgb;
      float caustic=sin(st.y*49.+j*3.+wave+t*1.8);
      vec3 apparition=skin*(.59+1.38*torch+.14*caustic)*vec3(.82,1.,1.06);
      float eyes=length(vec2(abs(st.x)-.112,st.y-.114));
      apparition+=vec3(.48,.96,.79)*exp(-62.*eyes)*(.22+burn*.64);
      col=mix(col,apparition+col*.087,(1.-smoothstep(.29,.51,r))*presence);
     }
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }
  `}))
 scene.add(water)
 return {
  splash(point,t){waves[index++%waves.length].set(point.x,point.z,t)},
  resize(){const w=low?512:850;target.setSize(w,Math.max(240,Math.round(w/cam.aspect)))},
  draw(t,state,ghost,h){
   uniforms.spirit.value.copy(ghost)
   uniforms.presence.value=h.look
   uniforms.burn.value=h.light
   uniforms.clock.value=t;uniforms.heading.value=state.yaw;uniforms.speed.value=state.v/5
   uniforms.lit.value=light.intensity>0?1:0
   uniforms.beam.value.subVectors(light.target.position,light.position).normalize()
   water.position.z=boat.position.z
   mirror.projectionMatrix.copy(cam.projectionMatrix)
   mirror.position.copy(cam.position);mirror.position.y*=-1
   mirror.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ')
   mirror.updateMatrixWorld()
   matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   water.visible=boat.visible=false
   renderer.setRenderTarget(target)
   renderer.render(scene,mirror)
   water.visible=boat.visible=true
   renderer.setRenderTarget(null)
   renderer.render(scene,cam)
  }
 }
}
