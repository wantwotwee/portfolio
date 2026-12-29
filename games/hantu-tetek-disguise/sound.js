const tracks={night:'night.mp3',dread:'dread.mp3',haunt:'haunt.mp3'}
const clips={},playing=new Set()
let master,bed,scoreGain,noise,musicLevel=.24
function bus(parent,value){
 const node=audio.createGain()
 node.gain.value=value;node.connect(parent)
 return node
}
function mix(value){
 musicLevel=value
 if(scoreGain)scoreGain.gain.setTargetAtTime(value,audio.currentTime,.7)
}
function beginAudio(){
 if(!window.AudioContext)return
 if(audio){audio.resume();return}
 audio=new AudioContext()
 master=bus(audio.destination,sound?.78:0)
 bed=bus(master,.35);scoreGain=bus(master,musicLevel)
 noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 for(const [key,path] of Object.entries(tracks)){
  fetch(path).then(r=>r.arrayBuffer()).then(data=>audio.decodeAudioData(data)).then(buffer=>{
   clips[key]=buffer
   if(key==='haunt')return
   const src=audio.createBufferSource()
   src.buffer=buffer;src.loop=true;src.connect(key==='night'?bed:scoreGain)
   src.start()
  }).catch(()=>console.warn('Could not load '+key))
 }
}
function effect(src,target,start,end){
 src.connect(target);playing.add(src)
 src.onended=()=>playing.delete(src)
 src.start(start)
 if(end)src.stop(end)
}
function silenceEffects(){
 for(const src of playing)src.stop()
 playing.clear()
}
function cue(key,gain){
 if(!audio||!sound||!clips[key])return
 const src=audio.createBufferSource()
 src.buffer=clips[key];src.playbackRate.value=.83+Math.random()*.13
 effect(src,bus(master,gain),audio.currentTime)
}
function note(hz,end,duration,volume=.08,delay=0){
 if(!audio||!sound)return
 const o=audio.createOscillator(),a=bus(master,0),t=audio.currentTime+delay
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(volume,t+.005);a.gain.exponentialRampToValueAtTime(.0001,t+duration)
 effect(o,a,t,t+duration)
}
function rustle(duration,volume,delay=0,hz=1700){
 if(!audio||!sound)return
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),a=bus(master,0),t=audio.currentTime+delay
 src.buffer=noise;filter.type='bandpass';filter.Q.value=.8;filter.frequency.value=hz
 filter.frequency.exponentialRampToValueAtTime(hz*.38,t+duration)
 filter.connect(a)
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(volume,t+duration*.2);a.gain.exponentialRampToValueAtTime(.0001,t+duration)
 effect(src,filter,t,t+duration)
}
function slam(delay=0){
 rustle(.23,.23,delay,650)
 note(195,76,.24,.12,delay)
 note(112,31,.58,.46,delay+.21)
 note(310,126,.18,.16,delay+.22)
 rustle(.25,.42,delay+.205,2300)
 note(659,585,.27,.15,delay+.28)
}
function reveal(ghost,admit){
 if(ghost){
  note(121,34,1.35,.27);rustle(.75,.24,0,550)
  if(admit)cue('haunt',.62)
  else for(const f of [555,832,1111])note(f,f*.995,1.3,.054)
 }else if(admit){
  for(const [i,f] of [440,659,880].entries())note(f,f*.998,.82,.066,i*.095)
 }else note(294,147,.58,.105)
}
$('sound').onclick=e=>{
 if(e.detail) e.currentTarget.blur()
 sound=!sound
 $('sound').textContent=sound?'Sound on':'Sound off'
 if(master)master.gain.setTargetAtTime(sound?.78:0,audio.currentTime,.025)
}
document.addEventListener('visibilitychange',()=>{
 if(!audio)return
 if(document.hidden)audio.suspend()
 else audio.resume()
})
