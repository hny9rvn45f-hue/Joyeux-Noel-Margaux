(function(){
  // ===== À PERSONNALISER =====
  var ACCESS_CODE = "LUMOS";
  var RIDDLES = [
    { q: "Pour ouvrir une porte verrouillée, un sorcier lance un sort qui commence par « Alo… ». Quel est ce sort ?", a: ["alohomora"], relic: "🗝️" },
    { q: "Harry reçoit pour ses 11 ans une chouette blanche comme la neige. Comment s’appelle-t-elle ?", a: ["hedwige"], relic: "🦉" },
    { q: "Quelle maison de Poudlard a pour emblème un serpent et pour fondateur Salazar ?", a: ["serpentard"], relic: "🐍" },
    { q: "Au Quidditch, quelle minuscule balle dorée et ailée l’Attrapeur doit-il saisir pour finir le match ?", a: ["vifdor", "vifdòr"], relic: "✨" }
  ];
  // ===========================

  var $ = function(id){return document.getElementById(id)};
  var step = 0;
  function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
  function save(){try{localStorage.setItem('hp-margaux-step',String(step))}catch(e){}}
  function load(){try{var v=localStorage.getItem('hp-margaux-step');return v===null?-1:parseInt(v,10)}catch(e){return -1}}
  function sparks(){
    for(var i=0;i<24;i++){(function(i){setTimeout(function(){
      var s=document.createElement('div');s.className='spark';
      s.style.left=(Math.random()*window.innerWidth)+'px';s.style.top=(window.innerHeight*0.4+Math.random()*window.innerHeight*0.5)+'px';
      document.body.appendChild(s);setTimeout(function(){s.remove()},1700);
    },i*40)})(i)}
  }
  function renderProgress(){
    var p=$('progress');p.innerHTML='';
    RIDDLES.forEach(function(_,i){var d=document.createElement('span');d.className='dot'+(i<step?' done':'');p.appendChild(d)});
  }
  function renderRelics(id){
    var c=$(id);c.innerHTML='';
    for(var i=0;i<Math.min(step,RIDDLES.length);i++){var r=document.createElement('div');r.className='relic';r.textContent=RIDDLES[i].relic;c.appendChild(r)}
  }
  function show(){
    $('gate').classList.toggle('hidden',step>=0);
    $('game').classList.toggle('hidden',!(step>=0&&step<RIDDLES.length));
    $('final').classList.toggle('hidden',step<RIDDLES.length);
    if(step>=0&&step<RIDDLES.length){
      $('q').textContent=RIDDLES[step].q;$('ans').value='';$('msg').textContent='';
      renderProgress();renderRelics('collection');
    }
    if(step>=RIDDLES.length){renderRelics('collection2')}
  }
  function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}

  function tryCode(){
    if(norm($('code').value)===norm(ACCESS_CODE)){
      step=0;save();sparks();show();
    }else{
      var m=$('gate-msg');m.textContent='Le sceau reste fermé. Ce n’est pas le bon mot de passe.';m.className='msg bad center';shake($('code'));
    }
  }
  function tryAnswer(){
    var u=norm($('ans').value),m=$('msg');
    if(!u){m.textContent='Écris une réponse avant de lancer le sort.';m.className='msg bad center';return}
    var ok=RIDDLES[step].a.some(function(x){return norm(x)===u});
    if(ok){
      m.textContent='Bonne réponse ! Cinq points pour ta maison.';m.className='msg ok center';
      sparks();step++;save();
      setTimeout(show,900);
    }else{
      m.textContent='Raté, le sort n’a pas pris. Essaie encore.';m.className='msg bad center';shake($('ans'));
    }
  }
  $('open').addEventListener('click',tryCode);
  $('code').addEventListener('keydown',function(e){if(e.key==='Enter')tryCode()});
  $('send').addEventListener('click',tryAnswer);
  $('ans').addEventListener('keydown',function(e){if(e.key==='Enter')tryAnswer()});
  // Neige
  (function(){
    var cv=$('snow'),ctx=cv.getContext('2d'),W,H,flakes=[],BW=4,piles=new Map(),chunks=[];
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    function size(){W=cv.width=window.innerWidth;H=cv.height=window.innerHeight}
    size();window.addEventListener('resize',size);
    for(var i=0;i<220;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.4+0.8,v:Math.random()*0.9+0.5,d:Math.random()*Math.PI*2});
    // [sélecteur, hauteur max de neige en px, retrait latéral en px]
    // Les lettres des titres deviennent des petits supports pour la neige
    function split(el){
      el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());
      Array.prototype.slice.call(el.childNodes).forEach(function(n){
        if(n.nodeType!==3)return;
        var f=document.createDocumentFragment();
        n.textContent.split('').forEach(function(ch){
          if(/\s/.test(ch)){f.appendChild(document.createTextNode(ch));return}
          var s=document.createElement('span');s.className='ch';s.setAttribute('aria-hidden','true');s.textContent=ch;f.appendChild(s);
        });
        el.replaceChild(f,n);
      });
    }
    document.querySelectorAll('h1,h2').forEach(split);
    var mctx=document.createElement('canvas').getContext('2d'),mcache={};
    function clearM(){mcache={}}
    if(document.fonts){document.fonts.ready.then(clearM);document.fonts.addEventListener('loadingdone',clearM)}
    function metrics(el){
      var cs=window.getComputedStyle(el),ch=el.textContent;
      var font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,key=font+'|'+ch;
      if(mcache[key])return mcache[key];
      mctx.font=font;
      var m=mctx.measureText(ch);
      return mcache[key]={
        l:m.actualBoundingBoxLeft||0,
        r:m.actualBoundingBoxRight||m.width,
        asc:m.actualBoundingBoxAscent||parseFloat(cs.fontSize)*0.7,
        fa:m.fontBoundingBoxAscent!=null?m.fontBoundingBoxAscent:parseFloat(cs.fontSize)*0.9
      };
    }
    var SEL=[['.parch',12,0,false],['.seal',6,0,true],['.relic',6,0,true],['button',4,0,false]];
    function platforms(){
      var out=[];
      SEL.forEach(function(s){
        document.querySelectorAll(s[0]).forEach(function(el){
          var r=el.getBoundingClientRect();
          if(r.width<4||r.height<4||r.bottom<0||r.top>H)return;
          var l=r.left+s[2],w=r.width-2*s[2],n=Math.ceil(w/BW),p=piles.get(el);
          if(!p||p.length!==n){p=new Array(n).fill(0);piles.set(el,p)}
          out.push({l:l,w:w,top:r.top,cap:s[1],h:p,c:s[3],cx:l+w/2,cy:r.top+w/2,rad:w/2,bw:BW,tp:10});
        });
      });
      document.querySelectorAll('.ch').forEach(function(el){
        var r=el.getBoundingClientRect();
        if(r.width<2||r.bottom<0||r.top>H)return;
        var m=metrics(el),l=r.left-m.l,w=m.l+m.r;
        if(w<3)return;
        var n=Math.ceil(w/2),p=piles.get(el);
        if(!p||p.length!==n){p=new Array(n).fill(0);piles.set(el,p)}
        out.push({l:l,w:w,top:r.top+m.fa-m.asc,cap:3,h:p,c:false,bw:2,tp:w/2});
      });
      return out;
    }
    // Hauteur de la surface en x : plate pour un rectangle, en arc pour un cercle
    function surf(pl,x){
      if(!pl.c)return pl.top;
      var d=(x-pl.cx)/pl.rad;
      if(d<-1||d>1)return pl.cy;
      return pl.cy-pl.rad*Math.sqrt(1-d*d);
    }
    // La neige tient moins sur les pentes raides d’un cercle
    function capAt(pl,x){
      if(!pl.c)return pl.cap;
      var d=(x-pl.cx)/pl.rad;
      return pl.cap*Math.sqrt(Math.max(0,1-d*d));
    }
    function land(pl,x){
      var c=Math.floor((x-pl.l)/pl.bw);
      [[0,2.5],[-1,1],[1,1],[-2,0.4],[2,0.4]].forEach(function(o){
        var i=c+o[0];
        if(i>=0&&i<pl.h.length)pl.h[i]=Math.min(capAt(pl,pl.l+i*pl.bw+pl.bw/2),pl.h[i]+o[1]);
      });
    }
    // Secousse : la neige accumulée se détache et retombe
    function shake(){
      platforms().forEach(function(pl){
        for(var i=0;i<pl.h.length;i++){
          var h=pl.h[i];
          if(h<0.4)continue;
          var x=pl.l+i*pl.bw+pl.bw/2,y=surf(pl,x)-h,n=Math.max(1,Math.round(h/3));
          for(var j=0;j<n&&chunks.length<1400;j++){
            chunks.push({x:x+(Math.random()-0.5)*pl.bw,y:y+Math.random()*h,vx:(Math.random()-0.5)*2.2,vy:-Math.random()*1.5,r:Math.random()*1.4+0.7,life:70+Math.random()*50});
          }
        }
      });
      piles.forEach(function(p){p.fill(0)});
      var m=document.querySelector('main');
      if(m){m.classList.remove('jolt');void m.offsetWidth;m.classList.add('jolt')}
    }
    var lastAcc=null,hits=0,hitT=0,lastShake=0,listening=false;
    function onMotion(e){
      var a=e.accelerationIncludingGravity;
      if(!a)return;
      var x=a.x||0,y=a.y||0,z=a.z||0;
      if(lastAcc){
        var d=Math.abs(x-lastAcc.x)+Math.abs(y-lastAcc.y)+Math.abs(z-lastAcc.z);
        if(d>25){
          var t=Date.now();
          if(t-hitT>600)hits=0;
          hits++;hitT=t;
          if(hits>=2&&t-lastShake>1500){lastShake=t;hits=0;shake()}
        }
      }
      lastAcc={x:x,y:y,z:z};
    }
    function listen(){
      if(listening)return;
      listening=true;window.addEventListener('devicemotion',onMotion);
    }
    function askMotion(){
      try{
        if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
          DeviceMotionEvent.requestPermission().then(function(s){if(s==='granted')listen()}).catch(function(){});
        }else listen();
      }catch(e){}
    }
    function frame(){
      ctx.clearRect(0,0,W,H);
      var pls=platforms();
      ctx.fillStyle='rgba(255,255,255,0.85)';ctx.beginPath();
      flakes.forEach(function(f){
        f.d+=0.01;
        var nx=f.x+Math.sin(f.d)*0.5,ny=f.y+f.v,hit=null,hy=1e9;
        pls.forEach(function(pl){
          if(nx<pl.l||nx>=pl.l+pl.w)return;
          var c=Math.floor((nx-pl.l)/pl.bw),top=surf(pl,nx)-pl.h[c];
          if(f.y<=top&&ny>=top&&top<hy){hit=pl;hy=top}
        });
        if(hit){land(hit,hit.c?hit.cx+(nx-hit.cx)*0.6:nx);f.y=-5;f.x=Math.random()*W;return}
        f.x=nx;f.y=ny;
        if(f.y>H+5){f.y=-5;f.x=Math.random()*W}
        ctx.moveTo(f.x+f.r,f.y);ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      });
      ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.97)';
      pls.forEach(function(pl){
        var n=pl.h.length,tx=[],ty=[],by=[];
        for(var i=0;i<n;i++){
          var x=pl.l+i*pl.bw+pl.bw/2,s=surf(pl,x),h=pl.h[i];
          var t=pl.c?1:Math.min(1,Math.min(i*pl.bw,pl.w-i*pl.bw)/pl.tp);
          tx.push(x);ty.push(s-h*(0.3+0.7*t));by.push(s+Math.min(2,h));
        }
        ctx.beginPath();ctx.moveTo(tx[0],by[0]);
        for(var j=0;j<n;j++)ctx.lineTo(tx[j],ty[j]);
        for(var k=n-1;k>=0;k--)ctx.lineTo(tx[k],by[k]);
        ctx.closePath();ctx.fill();
      });
      ctx.fillStyle='#fff';
      for(var q=chunks.length-1;q>=0;q--){
        var c=chunks[q];
        c.vy+=0.28;c.vx*=0.99;c.x+=c.vx;c.y+=c.vy;c.life--;
        if(c.life<=0||c.y>H+10){chunks.splice(q,1);continue}
        ctx.globalAlpha=Math.min(1,c.life/30);
        ctx.beginPath();ctx.arc(c.x,c.y,c.r,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      requestAnimationFrame(frame);
    }
    var sb=document.createElement('button');
    sb.type='button';sb.className='snowbtn';sb.textContent='❄️ Secouer la neige';
    document.body.appendChild(sb);
    sb.addEventListener('click',function(){askMotion();shake()});
    if(!(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'))listen();
    frame();
  })();

  step=load();show();
})();
