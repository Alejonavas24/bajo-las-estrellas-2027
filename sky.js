// A moonlit landscape. Paint the paper once and animate only the glints on top.
const TAU = Math.PI * 2
function randomSource(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0
    return (seed >>> 0) / 4294967296
  }
}
function dot(c, x, y, r, fill) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = fill
  c.fill()
}
function stops(g, colors) {
  colors.forEach(([t, color]) => g.addColorStop(t, color))
  return g
}
function glow(c, x, y, r, color, shape = 1) {
  c.save()
  c.translate(x,y)
  c.scale(1, shape)
  const g = c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0,7)+'00')
  c.fillStyle = g
  c.fillRect(-r,-r,2*r,2*r)
  c.restore()
}
function sparkle(c,x,y,r,col) {
  c.save()
  c.translate(x,y)
  c.scale(r*.72,r)
  c.beginPath()
  c.moveTo(0,-1)
  c.bezierCurveTo(.08,-.17,.15,-.1,1,0)
  c.bezierCurveTo(.15,.1,.08,.17,0,1)
  c.bezierCurveTo(-.08,.17,-.15,.1,-1,0)
  c.bezierCurveTo(-.15,-.1,-.08,-.17,0,-1)
  c.fillStyle=col
  c.fill()
  c.restore()
}

function moon(c,x,y,r) {
  glow(c,x,y,r*3.8,'#ffd19224')
  glow(c,x,y,r*2.1,'#ffe9ab27')
  c.save()
  c.translate(x,y)
  c.rotate(-.77)
  c.beginPath()
  c.arc(0,0,r,-Math.PI/2,-Math.PI*1.5,true)
  c.bezierCurveTo(-.40*r,.69*r,-.67*r,-.31*r,0,-r)
  const gradient=stops(c.createLinearGradient(-r,-r,0,r),[
    [0,'#fffdf0'],[.46,'#fff1c8'],[1,'#ffc483']
  ])
  c.fillStyle=gradient
  c.shadowColor='#ffce88'
  c.shadowBlur=14
  c.fill()
  c.shadowBlur=0
  c.strokeStyle='#fffad4'
  c.lineWidth=.8
  c.stroke()
  c.restore()
  sparkle(c,x+.42*r,y-r*.39,.21*r,'#ffe8b3')
  sparkle(c,x+.14*r,y-r*.13,.082*r,'#fdcf86')
  dot(c,x+.31*r,y+.11*r,1.08,'#fff7c6')
}

function pine(c,x,y,h,ink,rand) {
  c.save()
  c.translate(x,y)
  c.rotate((rand()-.5)*.09)
  c.scale(h,h)
  c.fillStyle=ink
  c.beginPath()
  c.moveTo(-.016,0)
  c.lineTo(0,-1.02)
  c.lineTo(.016,0)
  for(let k=0;k<27;k++) {
    const t=k/27
    const b=-1+t*.8
    for(const side of [-1,1]) {
      const reach=(.024+.16*t)*(.52+rand()*.56)*side
      const slope=.027+.092*t
      c.moveTo(0,b)
      c.quadraticCurveTo(reach*.46,b+slope*.8,reach,b+slope)
      for(let i=8;i>0;i--){
        c.lineTo(reach*(i/9),b+slope*(.9+i/55+rand()*.48))
        c.lineTo(reach*(i/9-.12),b+slope*(.6+i/36))
      }
      c.lineTo(0,b+slope*1.3)
    }
  }
  c.fill()
  c.restore()
}

function couple(c,x,y,size) {
  c.save()
  c.translate(x,y)
  c.scale(size/152,size/152)
  c.translate(-97,-152)
  const shape=(d,fill,stroke,w=1)=>{
    const p=new Path2D(d)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  const dark='#090c21', gold='#fbc098'
  c.lineCap='round'
  c.lineJoin='round'
  c.shadowColor='#ffc89588'
  c.shadowBlur=6
  // Jacket, neck, tousled hair.
  shape('M17 151 Q23 135 23 113 L22 83 Q22 63 37 60 L55 54 Q60 51 59 43 L55 37 Q51 38 50 30 L51 25 L48 29 Q46 18 52 11 L47 13 Q50 7 58 7 Q58 4 65 1 L62 6 Q74 -2 81 4 L79 1 Q93 6 92 19 L95 15 Q95 22 90 30 Q94 28 92 35 Q92 38 88 38 L86 45 L87 51 L112 62 L115 149 Z',dark,gold,1)
  // Sweater, long hair and the tilt of her head towards his shoulder.
  shape('M96 150 L94 79 Q89 76 87 64 C88 56 81 51 88 42 C98 26 117 34 123 46 C130 58 126 64 137 71 Q146 80 151 83 Q159 87 165 108 L181 146 Z',dark,gold,1)
  c.shadowBlur=0
  shape('M14 157 L23 112 Q23 78 31 65 L58 55 L85 52 Q98 56 105 68 L145 90 L169 124 L188 157Z',dark)
  shape('M29 69 Q41 60 61 58 L48 62 Q53 66 78 69 Q51 67 43 64Z M34 74 Q39 91 36 103 L34 130 L30 138 L33 127 L32 91Z','#28243d')
  shape('M63 49 Q75 53 84 48 M88 60 Q70 63 55 58 M27 82 Q26 88 29 95',null,'#49334b',1.4)
  shape('M89 45 C83 52 97 67 91 79 C85 98 99 103 94 119 C107 109 110 103 103 84 Q111 94 108 106 Q115 98 116 92 Q125 116 141 110 Q134 111 128 99 Q140 110 153 101 Q140 103 135 89 Q143 97 154 96 Q142 87 140 80 Q117 61 116 44Z','#101025')
  shape('M98 37 Q113 31 121 47 C111 37 104 37 98 37 M125 53 C127 69 133 72 139 76 C129 74 126 67 125 53 M146 84 Q155 89 159 104 L152 94 Q150 92 146 84','#674055')
  shape('M103 40 Q118 40 122 58 T141 83 M106 54 C129 70 104 72 132 94 M151 114 Q149 121 156 130',null,'#38263e',1.5)
  shape('M153 86 Q162 93 165 109 Q167 121 174 127 M126 57 Q129 71 144 75 Q149 76 151 74 M48 57 Q28 58 24 75',null,'#f4b992',.9)
  // His arm around her waist.
  shape('M38 118 Q75 124 113 122 Q146 118 156 127 L166 142 L127 159 L77 158 Q46 144 38 118Z','#11142e')
  shape('M49 124 Q90 133 137 123 Q111 135 81 131Z','#2b2742')
  c.restore()
}

function paint(c,w,h,lights) {
  const rand=randomSource(2027)
  const mid=w/2, horizon=h*.815, u=Math.min(w/420,h/800)
  const sky=stops(c.createLinearGradient(0,0,0,h),[
    [0,'#060c22'],[.25,'#101939'],[.53,'#19244c'],[.66,'#3e4075'],
    [.73,'#855d91'],[.78,'#e68c99'],[.823,'#ffbf95'],[1,'#273153']
  ])
  c.fillStyle=sky
  c.fillRect(0,0,w,h)
  glow(c,mid,h*.814,w*.42,'#ffcf96dc',h*.27/w)
  // Distant clouds.
  for(let i=0;i<150;i++) {
    const x=rand()*w,y=(.64+rand()*.16)*h
    glow(c,x,y,(.03+rand()*.1)*w,i%2?'#ffb0901e':'#15184129',h/w*(.012+rand()*.13))
  }
  for(const side of [0,1]) {
    for(let j=0;j<85;j++){
      const t=rand(), x=w*(side?1-t*.5:t*.5)
      const y=h*(.46-.53*t+(rand()-.5)*.45)
      glow(c,x,y,h*(.04+.12*rand()),j%2?'#736ba50a':'#6d97ff09')
    }
  }
  const radius=Math.max(31,Math.min(h*.064,w*.115,60))
  const moonY=h*.165
  for (let i=0;i<Math.max(w*h/1040,300);i++) {
    const x=rand()*w,y=rand()*h*.765
    if(Math.hypot(x-mid,y-moonY)<radius*1.15)continue
    const center=Math.abs(x-mid)<Math.min(w*.44,385)&&y>.27*h&&y<h*.665
    const r=(.25+rand()**4*1.14)*(center ? .62 : 1)
    c.globalAlpha=(.35+rand()*.62)*(center ? .5 : 1)
    if(r>1.14)glow(c,x,y,r*4,'#ffd48c52')
    dot(c,x,y,r,i%3?'#ffedcb':'#c9dcff')
    if(!center&&rand()<.048)lights.push({x,y,r:r*1.2+1,t:rand()*TAU})
  }
  c.globalAlpha=1
  for(const [px,py,sz] of [[.26,.086,4],[.094,.225,6],[.072,.63,4],[.165,.456,5],[.354,.22,4],[.878,.11,5],[.681,.23,3.5],[.927,.447,6],[.815,.56,4],[.734,.678,5],[.29,.69,4]]) {
    let x=w*px,y=h*py
    if(w<730&&py>.28&&py<.64)x=px<.5?w*.04:w*.96
    if(Math.hypot(x-mid,y-moonY)<radius*1.3)continue
    glow(c,x,y,sz*2,'#ffba6950')
    sparkle(c,x,y,sz,'#ffdda0')
    lights.push({x,y,r:sz*1.25,t:rand()*TAU})
  }
  function constellation(x,y,pts) {
    const unit=Math.min(w*.13,h*.21)
    c.save()
    c.translate(x,y)
    c.beginPath()
    for(const [a,b] of pts)c.lineTo(a*unit,b*unit)
    c.lineWidth=.7
    c.strokeStyle='#ffdfa941'
    c.stroke()
    for(const [a,b] of pts){
      glow(c,a*unit,b*unit,6,'#ffc48057')
      dot(c,a*unit,b*unit,1.45,'#ffedc3')
    }
    c.restore()
  }
  constellation(.07*w,.32*h,[[0,0],[.27,.29],[.53,.21],[.64,-.15],[.28,-.02],[.27,.29],[.11,.6]])
  constellation(w*.79,h*.255,[[0,-.04],[.27,.05],[.48,.43],[.68,.19],[.85,.26],[.89,.59],[.48,.43]])
  moon(c,mid,moonY,radius)

  // Overlapping ridges dissolve into the haze at the centre of the lake.
  for(let i=0;i<5;i++){
    const by=h*(.77+i*.013)
    const rise=Math.min(h,w*1.35)*(.097+.026*i)
    const col=['#ae7195','#735988','#574a7b','#37355f','#212548'][i]
    c.fillStyle=col
    c.beginPath()
    c.moveTo(0,horizon+1)
    const step=Math.max(1,w/900)
    let jitter=0
    for(let x=0;x<w+step;x+=step) {
      const t=x/w,d=Math.abs(t-.5)*2
      jitter=jitter*.75+(rand()-.5)*.004*Math.min(h,w)
      const ridge=Math.sin(t*20+i*3)*.016+Math.cos(t*36+i*1.2)*.009+Math.sin(t*89+i)*.003
      const y=by-rise*d**(1.3+i*.56)+ridge*h*(.32+.7*d)+jitter
      c.lineTo(x,y)
    }
    c.lineTo(w+1,horizon+1)
    c.fill()
    glow(c,mid,horizon,w*.32,'#ffba9040',.27*h/w)
  }
  c.fillStyle=stops(c.createLinearGradient(0,horizon,0,h),[[0,'#d28597'],[.2,'#8b6290'],[.56,'#534e83'],[1,'#1b2549']])
  c.fillRect(0,horizon,w,h-horizon)
  glow(c,mid,horizon,w*.32,'#ffbd8ccd',h*.49/w)
  for(let i=0;i<1000;i++) {
    const t=rand(),x=(i%2?rand():(rand()+rand()+1)/4)*w,y=horizon+t*(h-horizon)
    c.fillStyle=i%3?'#f3b0b533':'#17184130'
    c.fillRect(x,y,(.003+.032*rand())*w*(.65+t),.2+rand()*.9)
  }
  for(let i=0;i<175;i++) {
    const t=rand(),x=mid+(rand()-.5)*w*(.085+t*.19)
    c.fillStyle=i%2?'#ffe4b47d':'#ffcca670'
    c.fillRect(x,horizon+t*(h-horizon),.8+rand()*w*.028,.25+rand()*1.2)
  }
  for(const dir of [-1,1]){
    c.save()
    c.translate(dir===1?0:w,0)
    c.scale(dir,1)
    // Tree-covered headlands, village lights reflected on the water.
    for(let i=0;i<2;i++){
      const reach=w*(.36-i*.09+dir*.028),y=horizon+i*.045*h
      const ink=i?'#111932':'#202141'
      const contour=t=>y-Math.min(h,1.1*w)*(
        .085*(1-t)**1.45+.008*Math.sin(t*12+dir)*(1-t)
      )
      c.beginPath()
      c.moveTo(0,contour(0))
      for(let j=1;j<=100;j++){
        const t=j/100
        c.lineTo(t*reach,contour(t)-rand()*1.7)
      }
      for(let j=100;j>=0;j--){
        const t=j/100
        c.lineTo(t*reach,y+Math.sin(t*6)**2*2+(1-t)*h*.014+rand()*1.4)
      }
      c.fillStyle=ink
      c.fill()
      for(let j=1;j<70;j++){
        const t=j/70
        const treeH=Math.min(h,w*1.8)*(.004+rand()*.06)*(1-t)
        pine(c,reach*t,contour(t)+1,treeH,ink,rand)
      }
      // Tiny roofs and windowpanes near the far shore.
      if(i===0)for(let j=0;j<Math.min(28,Math.ceil(w/42));j++){
        const t=.42+.53*rand()
        const x=reach*t,ly=contour(t)+rand()*(y-contour(t))*.88
        const size=(3+rand()*6)*Math.min(1, w/690+.28)
        c.fillStyle=j%2?'#3c2d4b':'#292440'
        c.fillRect(x,ly-size*.65,size,size*.65)
        c.fillStyle='#161631'
        c.beginPath()
        c.moveTo(x-size*.15,ly-size*.65)
        c.lineTo(x+size*.45,ly-size)
        c.lineTo(x+size*1.12,ly-size*.65)
        c.fill()
        const paneY=ly-size*.45, paneSize=Math.min(1.4,size*.21)
        glow(c,x+size*.6,paneY,size*1.2,'#ffa25daa')
        c.fillStyle='#ffe6ab'
        c.fillRect(x+size*.23,paneY,paneSize,paneSize)
        c.fillRect(x+size*.62,paneY,paneSize,paneSize)
        for(let k=0;k<6;k++) {
          c.fillStyle='#ffbe8ca6'
          c.fillRect(x+rand()*4-2,y+h*.008+rand()*h*.023,1+rand()*4,.75)
        }
      }
    }
    for(let j=0;j<15;j++){
      const t=rand()
      pine(c,w*.17*t,h*(.945-.015*rand()),h*(.088+.19*rand())*(1-.76*t),'#10152f',rand)
    }
    pine(c,w*.032,h*.97,h*(.32+dir*.025),'#080e24',rand)
    pine(c,w*.095,h*.957,h*.21,'#090f26',rand)
    c.restore()
  }
  const baseline=h*.952
  couple(c,mid,baseline,Math.min(w*.265,h*.164))
  c.fillStyle='#080c21'
  c.beginPath()
  c.moveTo(0,h)
  const ground=t=>h*(.932+.035*Math.sin(t*Math.PI*2)**2-.04*Math.abs(.5-t)**2)
  for(let i=0;i<=w;i+=1)c.lineTo(i,ground(i/w)+rand()*3)
  c.lineTo(w,h)
  c.fill()
  for(let i=0;i<w*1.2;i++) {
    const x=rand()*w, y=ground(x/w)+4
    const edge=Math.abs(x/w-.5)*2
    const height=(6+rand()**2*(15+edge**3*55))*u
    if(Math.abs(x-mid)<h*.094)continue
    const tip=x+(rand()-.5)*height
    c.fillStyle=i%4?'#090e21':'#16172d'
    c.beginPath()
    c.moveTo(x-2,y)
    c.quadraticCurveTo(x,y-height*.73,tip,y-height)
    c.lineTo(x+1,y)
    c.fill()
    if(rand()<.05)dot(c,tip,y-height,rand()+.65,'#fbb579bd')
  }
  for(let i=0;i<42;i++){
    const x=rand()*w,y=h*(.79+rand()*.19)
    if(Math.abs(x-mid)<Math.min(h*.15,w*.22))continue
    glow(c,x,y,5,'#ffc47759')
    dot(c,x,y,rand()+.5,'#ffcd86')
    lights.push({x,y,r:2.2,t:rand()*TAU,fly:true})
  }
}

export function mountSky(container) {
  const paper=document.createElement('canvas'), sparkles=document.createElement('canvas')
  for(const el of [paper,sparkles]){
    el.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    el.setAttribute('aria-hidden','true')
    container.appendChild(el)
  }
  const stars=sparkles.getContext('2d')
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const lights=[]
  let w=0,h=0,frame=0,last=0
  const tick=time=>{
    frame=requestAnimationFrame(tick)
    if(time-last<64)return
    last=time
    stars.clearRect(0,0,w,h)
    for(const light of lights) {
      const {x,y,t,r,fly}=light
      const wave=(Math.sin(t+time*.001*(.75+t*.26))+1)/2
      stars.globalAlpha=wave*wave*.87
      if(fly) glow(stars,x,y,r*4,'#ffb150d6')
      else sparkle(stars,x,y,r,'#fffde3')
    }
  }
  const animate=()=>{
    cancelAnimationFrame(frame)
    stars.clearRect(0,0,w,h)
    if(!media.matches&&!document.hidden&&w&&h)frame=requestAnimationFrame(tick)
  }
  function draw(){
    w=container.clientWidth
    h=container.clientHeight
    if(!w||!h)return
    const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4600000/(w*h)))
    paper.width=Math.round(w*ratio)
    paper.height=Math.round(h*ratio)
    sparkles.width=w
    sparkles.height=h
    const ctx=paper.getContext('2d')
    ctx.scale(paper.width/w,paper.height/h)
    lights.length=0
    paint(ctx,w,h,lights)
    animate()
  }
  const observer=new ResizeObserver(()=>{
    if(w!==container.clientWidth||h!==container.clientHeight)draw()
  })
  observer.observe(container)
  media.addEventListener('change',animate)
  document.addEventListener('visibilitychange',animate)
  draw()
  return ()=>{
    cancelAnimationFrame(frame)
    media.removeEventListener('change',animate)
    document.removeEventListener('visibilitychange',animate)
    observer.disconnect()
    paper.remove()
    sparkles.remove()
  }
}
