import * as T from 'three'

// All lengths use the cabinet frame. A pair of strip lights, a broad
// diffuser and warm light from the apron reflect differently on a domed
// bumper and on a flat panel. These passes only run when the static
// color/depth cache is built, never on the per-frame ball or score.
export function finish<TMat extends T.Material>(material:TMat,amount:number,cool:number,polish:number){
  material.userData.alloy=new T.Vector3(amount,cool,polish)
  return material
}

export function mill(m:T.Material){
 if(!(m instanceof T.MeshPhongMaterial))return
 const settings=m.userData.alloy??new T.Vector3(.18,.32,.54)
 m.onBeforeCompile=shader=>{
   shader.uniforms.finishParams={value:settings}
   shader.vertexShader='varying vec3 vAlloyPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlloyPos=position;')
   shader.fragmentShader=`
     varying vec3 vAlloyPos;
     uniform vec3 finishParams;
     float frost(vec2 p){
       vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
       q+=dot(q,q.yzx+19.19);
       return fract((q.x+q.y)*q.z);
     }
     float diffuser(float v,float size,float feather){
       return 1.-smoothstep(size,size+feather,abs(v));
     }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=vAlloyPos;
     vec3 toward=normalize(cameraPosition-p);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     float reflectance=finishParams.x;
     float blue=finishParams.y;
     float polish=finishParams.z;
     float viewCos=clamp(dot(n,toward),0.,1.);
     float rim=pow(1.-viewCos,3.);
     vec3 beam=reflect(-toward,n);
     vec2 q=p.xy+beam.xy*((570.-p.z)/max(.24,beam.z));
     float axis=q.x+.46*(q.y-940.);
     float transverse=q.y-.38*q.x;
     float grain=frost(floor(vec2(.075*p.x+.04*p.y,1.45*p.y+.25*p.z)))-.5;
     float sand=frost(floor(p.xy*1.35+p.zz))-.5;
     float rough=mix(68.,9.,polish);
     vec3 tint=mix(vec3(1.,.59,.23),vec3(.32,.71,1.),blue);
     vec3 key=vec3(.9,.92,1.);
     vec3 rad=vec3(.021,.041,.105);
     rad+=vec3(.13,.28,.54)*diffuser(axis-388.,63.,180.);
     rad+=key*.71*diffuser(axis-242.,20.,rough*1.7);
     rad+=key*.58*diffuser(axis-197.,5.,rough*.62);
     rad+=vec3(.025,.45,1.0)*.5*diffuser(axis-710.,18.,rough*1.5);
     rad+=vec3(.21,.16,.7)*.44*diffuser(axis-778.,40.,74.);
     rad+=vec3(.73,.86,1.)*.46*diffuser(transverse-1460.,31.,rough*2.4);
     rad+=vec3(.96,.46,.14)*.68*diffuser(transverse-416.,13.,rough);
     rad*=smoothstep(.04,.62,beam.z);
     float edge=diffuser(abs(beam.x)-.75,.048,.16);
     float edge2=diffuser(abs(beam.y)-.48,.043,.11);
     rad+=edge*mix(vec3(.92,.47,.18),vec3(.26,.83,1.0),step(0.,beam.x))
          +edge2*vec3(1.,.86,.67)*.41;
     vec3 color=outgoingLight*(1.-.26*reflectance);
     float mask=.40+.60*smoothstep(.014,.21,dot(color,vec3(.23,.68,.09)));
     color+=reflectance*mask*(rad/(vec3(1.)+.52*rad))*mix(tint,vec3(1.),.26+.52*polish);
     color+=rim*reflectance*mix(vec3(.36,.44,.64),tint,.59);
     color*=1.+(.205*grain+.09*sand)*(1.-.47*polish);
     // The incline and deck use different UVs for their enamel. Cut a
     // single family of hexes in cabinet space so the edges meet.
     #ifdef FLIGHT_TILES
       const float pitch=32.;
       vec2 tilePos=p.xy-vec2(126.,686.);
       vec2 lattice=pitch*vec2(1.,1.7320508);
       vec2 a=mod(tilePos+.5*lattice,lattice)-.5*lattice;
       vec2 b=mod(tilePos,lattice)-.5*lattice;
       vec2 local=dot(a,a)<dot(b,b)?a:b;
       vec2 edgeAxis=dot(abs(local),vec2(.5,.8660254))>abs(local.x)
         ?vec2(.5,.8660254):vec2(1.,0.);
       float inset=.5*pitch-dot(abs(local),edgeAxis);
       float pixel=max(.55,.65*length(fwidth(tilePos)));
       float grout=1.-smoothstep(.65-.5*pixel,.65+.5*pixel,inset);
       float bevel=1.-smoothstep(1.45-.5*pixel,1.45+.5*pixel,inset);
       float lightSide=dot(sign(local)*edgeAxis,vec2(-.56,.83));
       float cell=frost(floor((tilePos-local)*2./lattice+.5));
       color*=.88+.24*cell;
       color+=vec3(.37,.16,.062)*bevel*max(0.,lightSide);
       color*=1.-.66*grout-.13*bevel*max(-lightSide,0.);
     #endif

     outgoingLight=max(color,vec3(0.));
     #include <opaque_fragment>
   `)
 }
 m.customProgramCacheKey=()=> 'flight-alloy-1'
}

