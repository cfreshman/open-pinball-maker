const b=require('esbuild'),fs=require('node:fs')
const entry=['vpt/flipper/flipper-hit','vpt/ball/ball-hit','vpt/ball/ball-mover','math/vertex2d','math/vertex3d','physics/constants','math/matrix2d','physics/collision-event'].map(s=>"export * from './package/dist/esm/lib/"+s+".js'").join(';')
const r=b.buildSync({stdin:{contents:entry,resolveDir:__dirname},platform:'browser',target:'safari16',format:'iife',globalName:'Probe',bundle:true,metafile:true,write:false,minify:true})
fs.writeFileSync(require('node:path').join(__dirname,'physics.js'),r.outputFiles[0].contents)
