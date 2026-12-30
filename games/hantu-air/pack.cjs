const fs=require('fs'),esbuild=require('esbuild')
const read=f=>fs.readFileSync(f,'utf8')
let js=esbuild.buildSync({entryPoints:['play.js'],bundle:true,write:false,minify:true,format:'esm'}).outputFiles[0].text
for(const f of ['tree.webp','sky.webp','hantu.webp'])js=js.replaceAll(f,'data:image/webp;base64,'+fs.readFileSync(f).toString('base64'))
for(const f of ["river.mp3","paddle.mp3"])js=js.replaceAll(f,"data:audio/mpeg;base64,"+fs.readFileSync(f).toString("base64"))
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace('<script type="module" src="play.js"></script>',()=>'<script type="module">'+js+'</script>')
fs.writeFileSync('../../../Hantu Air - Beneath the Water.html',html+'\n<!--'+read('THREE-LICENSE.txt')+'-->')
