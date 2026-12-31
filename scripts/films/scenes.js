// Offline storyboards, not simulated product windows. Coordinates refer to a 960 x 480 stage.
function drawScene(c, id, t, en, shots) {
  const ink = '#103f36', green = '#068260', mint = '#7addae', ice = '#e4f6ee', sky = '#96c6f8';
  const white = '#ffffff', gold = '#ffc754', red = '#e25043', blue = '#335b91';
  const step = Math.floor(t/4), stage = t%4;
  const at = (s, d=1) => { const v = Math.max(0,Math.min((t-s)/d,1)); return v*v*(3-2*v); };
  const mix = (a,b,f) => Math.round(a+(b-a)*f);
  const say = (zh,english) => en ? english : zh;
  function rect(x,y,w,h,color=white,r=14,stroke='',weight=4) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(color) { c.fillStyle=color; c.fill(); }
    if(stroke) { c.strokeStyle=stroke; c.lineWidth=weight; c.stroke(); }
  }
  function line(x,y,X,Y,color=ink,l=6) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); c.lineCap='round'; c.strokeStyle=color; c.lineWidth=l; c.stroke();
  }
  function text(msg,x,y,size=38,color=ink,max=800) {
    c.font='600 '+size+'px Segoe UI, Microsoft YaHei'; c.fillStyle=color;
    c.textAlign='center'; c.textBaseline='middle'; c.fillText(msg,x,y,max);
  }
  const dot = (x,y,r,color) => rect(x-r,y-r,2*r,2*r,color,r);
  const key = (str,x=480,y=405,w=240) => {rect(x-w/2,y-32,w,64,ink,16);text(str,x,y,35,white,w-20);};
  function point(x,y,press=false) {
    if(press) {dot(x,y,30,'#ffc75480');dot(x,y,13,gold);}
    c.save(); c.translate(x,y); c.beginPath(); c.moveTo(0,0); c.lineTo(16,51); c.lineTo(25,29); c.lineTo(47,24);
    c.closePath(); c.strokeStyle=white; c.lineWidth=7; c.lineJoin='round'; c.stroke(); c.fillStyle=ink; c.fill(); c.restore();
  }
  function focus(x,y,w,h,f=1) {
    const dx=Math.round(w*f), dy=Math.round(h*f);
    rect(x,y,dx,dy,'#ffcc551a',5,red,5); point(x+dx,y+dy,true);
  }
  function arrow(x,y,X,Y,f=1) {
    if(!f) return;
    const a=Math.atan2(Y-y,X-x), ex=mix(x,X,f), ey=mix(y,Y,f);
    line(x,y,ex,ey,red,9);
    for(const i of [-.55,.55]) line(ex,ey,ex-28*Math.cos(a+i),ey-28*Math.sin(a+i),red,9);
  }
  function card(x,y,w=270,h=184,n=0){
    const col = [green,blue,'#a35623'][n];
    x=Math.round(x);y=Math.round(y);
    rect(x,y+6,w,h,'#b8dcd0',18); rect(x,y,w,h,white,18,'#b8dcd0',2);
    rect(x+w*.09,y+h*.13,w*.38,h*.07,col,6);
    const bars=[[.18,.31,.24,.43,.56],[.51,.26,.38,.43,.19],[.23,.54,.42,.21,.32]][n];
    bars.forEach((v,i)=>rect(x+w*(.09+i*.17),y+h*(.86-v),w*.125,h*v,i<3 ? [mint,sky,gold][n]:col,4));
  }
  function paper(x,y,w,h,n=5) {
    rect(x,y,w,h,white,12,'#b8dcd0',3);
    for(let i=0;i<n;i++) rect(x+22,y+20+i*(h-25)/n,(w-44)*[.6,1,.9,.7,1][i%5],11,i ? '#b3cfc4':green,6);
  }
  function image(name,x,y,w,h) {c.drawImage(shots[name],x,y,w,h);}
  function clip(x,y,w,h,draw){ c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); draw(); c.restore(); }
  function group(n) { c.save();c.globalAlpha=n; }
  const advance = at(4.3,1.6), end = at(8.2,1.2);
  rect(0,0,960,480,ice,0);
  if(id==='shake') {
    const wave=(s)=>t>s&&t<s+1.6?Math.sin((t-s)*Math.PI*3.75)*74:0;
    group(1-at(5.25,.45)+at(9.25,.45));card(70,82,237,158,1);card(625,214,247,162,2);c.restore();
    const x=Math.round(320+wave(4.1)+wave(8.1));card(x,127,320,222);point(x+151,195-mix(-100,0,at(0,1.6)),t>=1.6);
  } else if(id==='edge') {
    rect(100,44,760,390,'#cfebdf',18,ink,6);
    const move=at(1,1.2), dock=at(2.25,.6), peek=at(4.95,.55)-at(6.7,.55), open=at(9.3,.55);
    clip(104,48,752,382,()=>{
      card(mix(260,611,move)+mix(0,249,dock-peek-open),122,242,205);
      if(dock&&!open)rect(829,160,27,128,green,12);
    });
    const px=mix(390,855,move)-mix(0,285,at(2.9,.7)-at(4,.95)+at(6,.7)-at(8.2,1))-mix(0,14,at(4));
    point(px,215,(t<2.25||t>=9.2&&t<9.7));
  } else if(id==='pass') {
    paper(240,64,480,245);const checked=at(6.1,.25);rect(470,166,57,58,checked?green:white,9,green);
    if(checked)text('✓',498,194,40,white);
    group(1-.68*at(1,1.5));card(284,110,394,236,1);c.restore();
    point(mix(615,496,advance),mix(264,190,advance),t>6&&t<6.6);
    key(['Alt + '+say('滚轮','Wheel'),say('鼠标穿透','Click-through'),'Ctrl+Alt+4'][step],480,409,320);
  } else if(id==='region') {
    // Keep the selected rectangle fixed as its surroundings fade.
    group(1-end);image('report',95,19,770,434);c.restore();
    c.drawImage(shots.report,222,80,625,226,250,75,438,158);
    if(!step) point(mix(490,250,at(1,1.4)),mix(295,75,at(1,1.4)));
    if(step===1) focus(250,75,438,158,advance);
    if(step===2) {rect(249,74,440,160,'',4,green);point(mix(688,760,end),mix(233,324,end));}
    key(['Ctrl+1',say('拖动框选','Drag'),say('松手钉图','Release')][step],480,394,252);
  } else if(['precision','repeat','clean','freeze'].includes(id)) {
    const clean=id==='clean', freeze=id==='freeze';
    if(clean){ group(1-at(.7)); for(let i=0;i<4;i++) rect(76,57+i*80,51,54,blue);c.restore(); }
    group(1-end);paper(164,47,632,300,6);c.restore();
    const x=id==='repeat'?mix(246,462,advance):364;
    const snap=id==='precision'||clean;
    if(freeze) {rect(328,135,300,100,ink); text('!   Error 42',478,184,39,white);}
    else if(!clean)card(x,111,237,167);
    if(clean&&end) {group(end);paper(164,47,632,300,6);c.restore();}
    if(!step)point(470,158);
    if(step===1){
      if(snap) { const s=clean ? 1-advance:advance;focus(mix(160,360,s),mix(43,107,s),mix(640,245,s),mix(308,179,s)); }
      else if(id==='repeat')focus(x-4,107,245,179);
      else if(freeze)point(718,300);
      else focus(360,107,245,179,advance);
    }
    if(freeze&&step===2)focus(321,129,314,112,end);
    if(step===2&&id!=='freeze')point(595,276,t<8.55);
    const labels={region:['Ctrl+1',say('拖动框选','Drag'),say('松手钉图','Release')],precision:['Ctrl+1',say('滚轮','Scroll'),say('单击','Click')],clean:[say('隐藏图标','Hide icons'),'Ctrl+1','PNG'],repeat:['Ctrl+1','R / Shift+R','Enter'],freeze:[say('等待提示','Wait'),'Ctrl+Shift+1',say('拖动框选','Drag')]};
    key(labels[id][step],480,410,262);
  } else if(id==='seams') {
    // Keep the same two rows in both views, then show the single joined sequence.
    const split=mix(245,0,end), delta=mix(0,3,advance);
    for(let i=0;i<2;i++) {
      const x=313+(i?split:-split), y=44+mix(0,144,i*end);
      rect(x,y,334,254,white,15);
      for(let row=0;row<5;row++){
        const n=row+1+(i?delta:0), top=y+15+row*47;
        text('0'+n,x+52,top+17,27,n===4||n===5?red:green);
        rect(x+108,top+11,125+(n*23)%76,14,n===4||n===5?gold:mint,7);
      }
    }
    if(!step)focus(73,54,325,240,at(.6,1.2));
    if(step===1)arrow(403,233,541,100,advance);
    if(step===2)focus(313,191,334,94,at(9.5));
  } else if(['scroll','pages'].includes(id)) {
    if(id==='pages') {
      for(let i=0;i<3;i++){
        const x=mix(400,160+240*i,advance), y=mix(45+104*i,102,advance);
        c.drawImage(shots.long,0,1034*i,1560,1034,x,y,160,106);
        if(advance===1)text('0'+(i+1),x+80,y+151,32,green);
      }
      key(['> 2400 px','Ctrl+S   /   A4','PNG'][step],480,389,312);
    } else {
      const f=at(3.8,3.2), offset=Math.round(f*830);
      rect(103,48,575,367,white,10);
      clip(114,57,553,349,()=>image('long',114,57-Math.round(offset*.88),553,1101));
      image('long',719,51,180,358);rect(717,49+Math.round(f*245),184,117,'#ffcc5522',4,red);
      if(step===0)focus(111,54,559,355,at(.4,1.5));
      else key(step===1?'≥ 35%':'Enter',487,369,186);
    }
  } else if(['ocr','silent'].includes(id)) {
    image('table',78,24,630,360);const p=at(.3,1.5);
    if(step<2)focus(105,130,126,178,p);
    else {paper(515,83,339,270,1);rect(521,93,325,235);['纯色卡片','复杂照片','表格细线','文字重排'].forEach((v,i)=>{if(t>8.1+i*.32)text(v,685,138+i*53,36);});}
    key(['Ctrl+1',id==='ocr'?'Ctrl+4':'Ctrl+T','Ctrl+V'][step],480,417);
  } else if(['eraser','retouch','simplify','compare'].includes(id)) {
    if(id==='eraser') {image(step===2?'after':'before',138,12,684,456);if(step===1)focus(605,278,94,91,advance);}
    if(id==='retouch') {image(['original','erased','refilled'][step],40,20,880,440);if(!step)focus(82,182,470,65,at(1,1.5));}
    if(id==='simplify') {image(step===2?'simple':'report',83,16,794,448);if(step===1)focus(243,74,452,163,advance);}
    if(id==='compare') {
      const cut=step===2 ? (Math.floor(t*2)%2 ? 821:137):mix(480,770,at(4,1.5))-mix(0,585,at(5.5,2));
      image('before',138,12,684,456);clip(138,12,Math.max(cut-138,0),456,()=>image('after',138,12,684,456));
      if(step<2){ line(cut,12,cut,468,green);point(cut,270);key(step?'H / V':'A / B',480,399,151); }
    }
  } else if((id==='tutorial'||id==='gif') && step<2 || (id==='studio' && !step)) {
    card(221,46,518,284);
    if(id==='studio') {
      dot(253,70,14,red); point(mix(338,621,at(.5,1.7)),236,t>2.2&&t<2.7);
    } else if(!step)focus(212,38,536,300,at(.4,1.5));
    else {
      dot(253,70,14,red);
      const x=mix(342,629,advance);point(x,230,t>5.8&&t<6.5);
      if(id==='tutorial'&&t>5.8)card(712,273,169,111);
    }
    const capture = id==='tutorial' ? (step?say('记录点击','Record clicks'):say('教程截图','Tutorial'))
      : step || id==='studio' ? say('关闭直接 MP4','Direct MP4 off') : say('区域录屏','Record region');
    key(capture,480,407,334);
  } else if(['tutorial','review','publish','studio','gif'].includes(id)) {
    // Highlight only visible controls in the original screenshot. No invented clicks or UI state.
    const doc=['tutorial','review','publish'].includes(id);
    if(doc)image('tutorial',128,10,704,460);else image('studio',44,10,872,460);
    const marks={
      tutorial:[[],[],[[133,51,168,165],[378,379,441,46],[719,439,80,25]]],
      review:[[[132,50,173,43]],[[283,53,22,89],[783,352,39,24]],[[401,50,81,24]]],
      publish:[[[379,16,391,25],[402,51,79,24]],[[364,439,164,25],[719,439,81,25]],[[531,439,80,25]]],
      studio:[[],[[96,359,514,36],[394,312,127,28]],[[640,191,256,29],[704,320,193,28],[720,419,176,34]]],
      gif:[[],[],[[96,359,514,36],[800,320,43,28]]],
    };
    marks[id][step].forEach(([x,y,w,h],i) => {
      const f=at(4*step+.2+i*1.05,.5);
      if(f) { group(f); rect(x,y,w,h,'#ffcc551a',5,doc?red:gold,4); c.restore(); }
    });
  } else if(['arrange','stitch','history','library','quick'].includes(id)) {
    for(let i=0;i<3;i++) {
      const selected = step===0||i===1||!['history','library','quick'].includes(id);
      const layout=id==='stitch'||id==='arrange';
      const x=layout?mix([65,307,649][i],(id==='stitch'?146+i*222:66+i*303),advance):72+i*295;
      const y=layout?mix([161,61,195][i],125,advance):140;
      group(selected?1:.18);card(x,y,221,153,i);c.restore();
      if(layout&&step===0&&t>i*.79)dot(x+205,y+15,15,green);
    }
    if(step&&id==='stitch')rect(138,118,684,175,'',8,green);
    if(step&&id==='library')text(step===1?'★':say('回收站','Recycle bin'),480,83,48,green);
    if(!step||!['arrange','stitch'].includes(id))point(mix(122,475,at(.3,2)),231,stage>2&&stage<2.6);
    const words={quick:[say('快捷暂存','Quick Access'),'OCR   /   PNG',say('锁定','Lock')],history:['Ctrl+H','960 × 640','Enter'],library:['Ctrl+H',say('收藏','Favorite'),say('查看卡片','Review')],stitch:['Ctrl',say('横向拼接','Horizontal'),'Ctrl+S'],arrange:['Ctrl',say('顶部对齐','Align top'),say('等距','Distribute')]};
    key(words[id][step],480,391,314);
  } else if(id==='reference') {
    paper(448,51,400,306,7);const x=mix(333,105,advance);card(x,99,316,218);point(x+150,199,t>4&&t<6);
    key(['Ctrl+1',say('拖动','Drag'),'L'][step],480,410);
    if(step===2)rect(x-6,93,328,230,'',20,green);
  } else if(['live','snapshot','board','project','wall'].includes(id)) {
    const remote=id==='wall'||id==='project', log=id==='live'||id==='snapshot';
    const x=mix(363,580,at(3.6,1.6));
    function panel(x,n){
      rect(x,100,308,210,ink);
      if(log){text('test  /  '+n,x+154,161,37,white);rect(x+30,222,n*18+16,21,mint);}
      else card(x+10,110,288,184,id==='project'?0:n%3);
    }
    const n=Math.floor(t)+1;panel(73,n);
    if(remote) {key(!step?'Loom':id==='wall'?(step===1?'LiveRelay':'Tile'):(step===1?'Ctrl+E':say('停止同步','Stop sync')),480,407,315);
      if(step===1||id==='wall'&&step===2){arrow(400,201,555,201,advance);panel(580,n);if(id==='wall'&&step===2){line(733,100,733,310,ink);line(580,205,889,205,ink);}}
      else rect(580,100,308,210,'',16,green);
    } else {
      if(t<3.5)focus(84,111,285,188,at(.6,1.35));else panel(x,id==='snapshot'?4:n);
      if(id==='live'&&step===1){dot(x,100,13,gold);point(x,100,true);}
      if(id==='board'&&step===2)arrow(564,343,755,211,end);
      key(!step?'Ctrl+2':id==='board'?'Alt+B':id==='snapshot'?(step===1?say('静态图','Still pin'):'Ctrl+S'):'LIVE');
    }
  } else if(['feedback','present','bubble','angle','curve'].includes(id)) {
    if(id==='angle'||id==='curve') {
      if(id==='curve') {
        const bend=mix(244,54,end);c.beginPath();c.moveTo(220,244);c.quadraticCurveTo(480,bend,mix(220,740,advance),244);c.strokeStyle=green;c.lineWidth=10;c.stroke();
        if(step===2){line(220,244,480,bend,blue,3);line(740,244,480,bend,blue,3);dot(480,bend,15,gold);point(480,bend);}
        key(['Ctrl+E',say('拖动端点','Drag endpoints'),say('控制点','Handle')][step],480,390,305);
      } else {line(320,301,705,301);line(320,301,594,27);if(step){c.beginPath();c.arc(320,301,148,-Math.PI/4,-Math.PI/4*(1-advance));c.strokeStyle=red;c.stroke();point(320+148*Math.cos(Math.PI/4*(1-advance)),301-148*Math.sin(Math.PI/4*(1-advance)));}
        if(end)text('45°',564,220,46);key(['Alt+R',say('夹角','Angle'),'Esc'][step]);}
    } else {
      card(290,93,396,264);const x=step===2&&id==='bubble'?mix(583,647,end):583;
      if(id==='present'&&step===1)dot(mix(357,580,advance),mix(297,221,advance),14,red);
      else arrow(372,61,x,196,id==='present'?end:advance);
      if(step===2&&id!=='present'){rect(86,32,297,67,ink);text(say('核对这一项','Check this one'),234,63,33,white);}
      if(id!=='present')key(!step?id==='bubble'?'Ctrl+E → X':'Ctrl+E':step===1?say('拖动','Drag'):id==='bubble'?'Ctrl+S':'Ctrl+C');
    }
  } else if(['cover','strip','edit'].includes(id)) {
    if(id==='edit'){
      const inset=Math.round(84*(advance-end));
      rect(184,64,592,272,white);card(288,93,384,209);focus(184+inset,64+inset*.27,592-2*inset,272-inset*.54);
    } else if(id==='cover') {
      const width=Math.round(459*advance);rect(157,72,646,262,white);
      text('ID:  130  •  642',480,145,48);text('a@example.org',480,259,48);
      rect(252,103,width,88,ink,0);rect(252,216,Math.round(459*at(6,1.5)),88,ink,0);
      if(step===1)point(252+(t<6?width:Math.round(459*at(6,1.5))),t<6?191:304,true);
    } else {
      const amount=Math.round(97*(at(5.8)-end));paper(236,45,488,306-amount,6);
      if(t<6.8){rect(236,147,488,97-amount,'#ffdac7',1);if(t>4)focus(236,147,488,97-amount,at(4));}
      else if(step===2)rect(237,147,486,97-amount,white,0);
    }
    key(['Ctrl+E',say('拖动框选','Drag'),id==='cover'?'Ctrl+S':say('检查结果','Review')][step],480,409,265);
  } else if(id==='palette'||id==='contrast') {
    const palette=id==='palette';
    if(palette){card(149,94,335,236);if(step) [green,mint,white].forEach((v,i)=>rect(556+96*i,136,80,80,v,14));
      if(step===1)point(mix(594,688,advance),177);if(step===2)text('#068260',693,266,43);key(['Ctrl+1',say('提取主色','Extract colors'),'CSS'][step],480,396,290);
    }else {rect(120,69,426,263,white);text('Aa',333,180,210);const x=mix(281,496,advance);point(x,199);dot(690,133,51,ink);if(step)dot(690,268,51,white);key(['Ctrl+1 → Z','W','Shift+C'][step]);}
  } else if(['record','audio','camera','frames'].includes(id)) {
    if(id==='audio'){
      for(let i=0;i<21;i++) {const h=step?16+Math.round(77*Math.abs(Math.sin((step===1?t:8)*3+i*.4))):5;rect(184+i*29,206-h,16,2*h,i<10?green:blue,9);}
      key(['15 / 30 / 60 fps',say('麦克风  +  系统声音','Mic + System audio'),'MP4'][step],480,386,395);
    }else if(id==='frames'){
      const x=mix(277,92,end), v=Math.min(t,4.27);rect(x,76,406,264,white);dot(x+205,Math.round(201+75*Math.sin(v*2)),52,green);
      if(end){rect(566,91,300,226,white);dot(716,Math.round(204+63*Math.sin(v*2)),38,green);}key(['GIF',say('暂停','Pause'),'PNG'][step]);
    }else {
      card(238,55,484,292);
      if(id==='camera') {
        const x=mix(626,769,advance);dot(x,192,76,blue);dot(x,171,24,white);rect(x-41,203,82,37,white,18);
        key(step===2?'Ctrl+C':say('画中画','Camera'));
      }
      else {if(!step)focus(227,46,507,313,at(.4,1.6));if(step===1){dot(282,95,14,red);point(mix(312,637,advance),216);}key([say('区域录屏','Region'),'REC  0:0'+Math.floor(stage),'MP4'][step]);}
    }
  } else if(['save','vault','path','style','watermark'].includes(id)) {
    if(id==='style'||id==='watermark') {
      if(id==='style'){const gap=Math.round(46*advance);rect(279-gap,93-gap,402+2*gap,230+2*gap,sky,24);}card(279,93,402,230);
      if(id==='watermark'&&step){group(advance);text('©  Studio',578,243,37,white);c.restore();}
      key(['Ctrl+S',id==='style'?say('留白','Padding'):say('可见水印','Credit'),'PNG'][step]);
    } else {
      const save=id==='save';card(110,124,267,187);
      rect(560,106,137,75,gold);rect(560,135,285,177,gold);rect(560,163,285,149,'#ffe4a1');
      if(step===1){const x=mix(246,719,advance);card(x-70,154,140,102);point(x,205,true);}
      if(step===2){rect(625,175,159,114,white);text('PNG',704,231);}
      key(step===0? (save?say('选中钉图','Select pin'):id==='vault'?'Vault':say('完成标注','Mark up')) : step===1?(save?'Shift + '+say('拖动','Drag'):say('复制','Copy')):save?'PNG':id==='vault'?'![](shot.png)':'… / shot.png',480,399,335);
    }
  } else if(['translate','formula','tables','art','codes','cli','settings','setup'].includes(id)) {
    if(id==='codes'){
      rect(217,67,526,266,white);let x=310;
      // EAN-8 sample: 96385074, including quiet zones and check digit.
      const bits='101'+'0001011'+'0101111'+'0111101'+'0110111'+'01010'+'1001110'+'1110010'+'1000100'+'1011100'+'101';
      for(const bit of bits){if(bit==='1')rect(x,107,5,121,ink,0);x+=5;}
      text('9638  5074',480,275);if(step===1)line(264,mix(105,246,advance),697,mix(105,246,advance),red);key(['Ctrl+1','Ctrl+4','96385074'][step]);
    } else if(id==='cli') {
      rect(39,91,882,254,ink);const cmd='.\\otter.exe ocr "C:\\Images\\shot.png"';
      text(!step?'otter.exe':cmd.slice(0,mix(1,cmd.length,at(4,3))),480,200,38,white);
      if(step===2)text('--json',480,277,38,mint);key(['Otter','PowerShell','Enter'][step]);
    } else if(id==='settings') {
      rect(186,66,588,267,step||t>2?ink:white);const fg=step||t>2?white:ink;
      text([t>2?say('深色','Dark'):say('浅色','Light'),'Ctrl+1','shot.png'][step],480,199,61,fg);
      point(mix(304,581,at(4*step,2)),268,stage>2&&stage<2.6);key([say('外观','Theme'),say('快捷键','Shortcuts'),say('命名','Naming')][step]);
    } else if(id==='setup') {
      rect(123,111,210,213,gold);text('ZIP',228,220,55);if(step){arrow(356,215,473,215,advance);rect(505,87,355,251,white);text('otter.exe',681,166,45);text('otter_live_hover_hook.dll',681,256,27,ink,321);}
      if(step===2)point(657,165,stage<1.2);key(['SHA-256',say('解压全部','Extract all'),'otter.exe'][step]);
    } else if(id==='art') {
      for(let i=0;i<2;i++){rect(180+i*382,124,206,176,white);text(i?'B':'A',283+i*382,208,68);dot(i?562:386,212,15,step?gold:green);}
      if(end)line(386,212,mix(386,562,end),212,green,9);key(['Shift+1','F6','Ctrl+Enter'][step]);
    } else {
      const words={translate:['Good morning','早上好','Good morning'],formula:['√(x² + 1)','\\sqrt{x^2+1}','√(x² + 1)'],tables:['A     12      B     34','A   │   12        B   │   34','A,12     B,34']};
      rect(126,86,708,228,white);text(words[id][step],480,200,56);
      if(step===1)line(185,mix(109,291,advance),775,mix(109,291,advance),green,4);
      key(id==='translate'?['Loom','Ctrl+5','Alt+5'][step]:['Loom',id==='tables'?'A / B':'LaTeX',id==='tables'?'CSV':say('复制','Copy')][step]);
    }
  } else throw Error('No storyboard for ' + id);
}
