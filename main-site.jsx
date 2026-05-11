// main-site.jsx — sub-page routing + curtain transitions + dynamic background

// ── Dynamic Background ────────────────────────────────────────────────
function DynamicBackground({ theme }) {
  const { useEffect, useRef } = React;
  const cvs = useRef(null);
  const themeRef = useRef(theme);
  useEffect(() => { themeRef.current = theme; }, [theme]);

  useEffect(() => {
    const canvas = cvs.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, raf, t = 0;
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const N = 55;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018, vy: (Math.random() - 0.5) * 0.00018,
      r: Math.random() * 1.3 + 0.4, phase: Math.random() * Math.PI * 2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.007;
      const dark = themeRef.current !== 'light';
      const [r,g,b] = dark ? [184,255,61] : [61,122,0];
      [
        [0.15+Math.sin(t*0.28)*0.09, 0.3+Math.cos(t*0.19)*0.1,  0.38],
        [0.78+Math.cos(t*0.23)*0.1,  0.62+Math.sin(t*0.33)*0.09, 0.32],
        [0.48+Math.sin(t*0.37)*0.11, 0.12+Math.cos(t*0.29)*0.06, 0.22],
      ].forEach(([bx,by,br]) => {
        const grad = ctx.createRadialGradient(bx*w,by*h,0,bx*w,by*h,br*w);
        const a = dark ? 0.05 : 0.07;
        grad.addColorStop(0,`rgba(${r},${g},${b},${a})`); grad.addColorStop(1,`rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad; ctx.fillRect(0,0,w,h);
      });
      pts.forEach(p => { p.x=(p.x+p.vx+1)%1; p.y=(p.y+p.vy+1)%1; });
      for (let i=0;i<N;i++) for (let j=i+1;j<N;j++) {
        const dx=(pts[i].x-pts[j].x)*w, dy=(pts[i].y-pts[j].y)*h;
        const d=Math.sqrt(dx*dx+dy*dy);
        if (d<170) { ctx.beginPath(); ctx.moveTo(pts[i].x*w,pts[i].y*h); ctx.lineTo(pts[j].x*w,pts[j].y*h); ctx.strokeStyle=`rgba(${r},${g},${b},${(1-d/170)*(dark?0.10:0.14)})`; ctx.lineWidth=0.5; ctx.stroke(); }
      }
      pts.forEach(p => { const pulse=Math.sin(t*2.4+p.phase)*0.5+0.5; ctx.beginPath(); ctx.arc(p.x*w,p.y*h,p.r*(1+pulse*0.3),0,Math.PI*2); ctx.fillStyle=`rgba(${r},${g},${b},${(dark?0.10:0.14)+pulse*0.13})`; ctx.fill(); });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={cvs} style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none' }} />;
}

// ── RevealWords — word/char stagger entrance (power3.out) ─────────────
// Each word (EN) or character (CJK) animates from y:40,opacity:0 → y:0,opacity:1
// stagger:0.08s  duration:1.2s  ease:power3.out
function RevealWords({ children, style, delay = 0, tag = 'div' }) {
  const { useEffect, useRef } = React;
  const ref = useRef(null);
  const Tag = tag;
  const isCJK = s => /[一-鿿぀-ヿ]/.test(s);

  const buildSpans = (child, bi) => {
    if (typeof child === 'string') {
      if (isCJK(child)) {
        return child.split('').map((c, ci) =>
          /\s/.test(c)
            ? <span key={`${bi}s${ci}`}>&nbsp;</span>
            : <span key={`${bi}c${ci}`} className="rv" style={{ display:'inline-block', opacity:0 }}>{c}</span>
        );
      }
      return child.split(/(\s+)/).map((w, wi) =>
        /^\s+$/.test(w)
          ? <span key={`${bi}sp${wi}`}>&nbsp;</span>
          : <span key={`${bi}w${wi}`} className="rv" style={{ display:'inline-block', opacity:0 }}>{w}</span>
      );
    }
    if (child == null) return [];
    return [<span key={`${bi}el`} className="rv" style={{ display:'inline-block', opacity:0 }}>{child}</span>];
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll('.rv'));
    if (!spans.length) return;
    if (window.gsap) {
      gsap.fromTo(spans,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: 0.08, delay }
      );
    } else {
      spans.forEach((s, i) => {
        s.style.opacity = '0'; s.style.transform = 'translateY(40px)';
        setTimeout(() => {
          s.style.transition = 'opacity 1.2s cubic-bezier(.215,.61,.355,1),transform 1.2s cubic-bezier(.215,.61,.355,1)';
          s.style.opacity = '1'; s.style.transform = 'translateY(0)';
        }, delay * 1000 + i * 80);
      });
    }
  }, []);

  const parts = [];
  React.Children.forEach(children, (child, i) => buildSpans(child, i).forEach(s => parts.push(s)));
  return <Tag ref={ref} style={style}>{parts}</Tag>;
}

// ── RevealBlock — whole-block entrance, staggered by delay ────────────
function RevealBlock({ children, style, delay = 0, tag = 'div', ...rest }) {
  const { useEffect, useRef } = React;
  const ref = useRef(null);
  const Tag = tag;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.gsap) {
      gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay });
    } else {
      el.style.opacity='0'; el.style.transform='translateY(40px)';
      setTimeout(() => {
        el.style.transition='opacity 1.2s cubic-bezier(.215,.61,.355,1),transform 1.2s cubic-bezier(.215,.61,.355,1)';
        el.style.opacity='1'; el.style.transform='translateY(0)';
      }, delay * 1000);
    }
  }, []);
  return <Tag ref={ref} style={{ opacity:0, ...style }} {...rest}>{children}</Tag>;
}

// ── Vertical Carousel — two-column auto-scroll, hover to pause ────────
function VerticalCarousel({ photos, accent, fg, bg, setCursor, onPhotoClick }) {
  const { useState } = React;
  const [paused, setPaused] = useState(false);
  const left  = photos.filter((_,i) => i%2===0);
  const right = photos.filter((_,i) => i%2!==0);
  const col = (items, dur, delay) => (
    <div style={{ flex:1, overflow:'hidden' }}>
      <div style={{ animation:`vscroll ${dur}s ${delay}s linear infinite`, animationPlayState:paused?'paused':'running' }}>
        {[...items,...items].map((p,i) => (
          <div key={i} style={{ marginBottom:10, position:'relative', overflow:'hidden', aspectRatio:'2/3' }}>
            <img src={p.src} alt={p.caption} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(1) contrast(1.1)', display:'block', transition:'filter 0.4s,transform 0.5s', transform:'scale(1.04)' }}
              onMouseOver={e=>{ e.currentTarget.style.filter='grayscale(0.3) contrast(1.15)'; e.currentTarget.style.transform='scale(1)'; }}
              onMouseOut={e=>{  e.currentTarget.style.filter='grayscale(1) contrast(1.1)';  e.currentTarget.style.transform='scale(1.04)'; }}
              onClick={()=>{ if(onPhotoClick) onPhotoClick(p); }}
            />
            <div style={{ position:'absolute', bottom:8, left:8, fontFamily:'"JetBrains Mono",monospace', fontSize:9, color:accent, letterSpacing:'0.08em', textTransform:'uppercase', mixBlendMode:'difference' }}>
              · {p.caption}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="vertical-carousel" style={{ padding:'0 32px', position:'relative' }}
      onMouseEnter={() => { setPaused(true);  setCursor(c=>({...c,mode:'pause'})); }}
      onMouseLeave={() => { setPaused(false); setCursor(c=>({...c,mode:'default'})); }}
    >
      <div style={{ display:'flex', gap:12, overflow:'hidden', height:'85vh' }}>
        {col(left,22,0)} {col(right,28,-6)}
      </div>
      <div style={{ position:'absolute', top:0,    left:32, right:32, height:90, background:`linear-gradient(to bottom,${bg},transparent)`, pointerEvents:'none', zIndex:4 }} />
      <div style={{ position:'absolute', bottom:0, left:32, right:32, height:90, background:`linear-gradient(to top,${bg},transparent)`,    pointerEvents:'none', zIndex:4 }} />
    </div>
  );
}

// ── Reel SVG ──────────────────────────────────────────────────────────
function Reel({ playing, accent, fg, bg, size, fillRatio, reverse }) {
  const r = size / 2;
  const spokes = 6;
  const innerR = r * 0.22;
  const filmR  = r * (0.32 + fillRatio * 0.36);
  return (
    <div style={{ width:size, height:size, flexShrink:0, transformOrigin:'center center', animation:playing?`${reverse?'reelCCW':'reelCW'} ${1.8+fillRatio}s linear infinite`:'none' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={r} cy={r} r={r-1}   fill="none" stroke={`${fg}22`} strokeWidth={1}/>
        <circle cx={r} cy={r} r={filmR}  fill={`${accent}14`} stroke={`${accent}55`} strokeWidth={0.6}/>
        {Array.from({length:spokes}).map((_,i)=>{
          const a=(i/spokes)*Math.PI*2;
          return <line key={i} x1={r+Math.cos(a)*innerR} y1={r+Math.sin(a)*innerR} x2={r+Math.cos(a)*filmR} y2={r+Math.sin(a)*filmR} stroke={`${fg}44`} strokeWidth={0.8}/>;
        })}
        <circle cx={r} cy={r} r={innerR} fill={bg} stroke={`${fg}44`} strokeWidth={1}/>
        <circle cx={r} cy={r} r={2.5}    fill={accent}/>
      </svg>
    </div>
  );
}

// ── Film Player ───────────────────────────────────────────────────────
function FilmPlayer({ accent, fg, bg, lang, playing, setPlaying, progress, duration, meta }) {
  const { useState } = React;
  const t = (zh,en) => lang==='中'?zh:en;
  const [expanded, setExpanded] = useState(false);

  const fmtTime = s => `${Math.floor(s/60)}:${String(Math.floor(s)%60).padStart(2,'0')}`;
  const timeStr = fmtTime(progress / 100 * duration);
  const durStr  = duration ? fmtTime(duration) : '--:--';
  return (
    <div className="film-player" style={{ marginTop:28,borderTop:`1px solid ${fg}15`,paddingTop:18 }}>

      {/* ── Collapsed row ── */}
      <div onClick={()=>setExpanded(e=>!e)} style={{ display:'flex',alignItems:'center',gap:14,cursor:'none',userSelect:'none' }}>
        {/* mini strip */}
        <div style={{ flexShrink:0,display:'flex',flexDirection:'column',gap:2 }}>
          <div style={{ display:'flex',gap:2 }}>
            {[0,1].map(i=><div key={i} style={{ width:8,height:4,border:`1px solid ${fg}33`,borderRadius:1 }}/>)}
          </div>
          <div style={{ display:'flex',gap:2 }}>
            {[0,1].map(i=>(
              <div key={i} style={{ width:26,height:20,background:i===0?`${accent}18`:'#111',border:`1px solid ${fg}22`,position:'relative',overflow:'hidden' }}>
                {i===0&&<div style={{ position:'absolute',inset:0,background:`linear-gradient(135deg,${accent}44,transparent)` }}/>}
              </div>
            ))}
          </div>
          <div style={{ display:'flex',gap:2 }}>
            {[0,1].map(i=><div key={i} style={{ width:8,height:4,border:`1px solid ${fg}33`,borderRadius:1 }}/>)}
          </div>
        </div>
        {/* info */}
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:'"JetBrains Mono",monospace',fontSize:9,letterSpacing:'0.12em',textTransform:'uppercase',color:accent,marginBottom:3 }}>
            {playing?'▶ ':'· '}{t('正在听','NOW PLAYING')}
          </div>
          <div style={{ fontSize:13,fontWeight:500,letterSpacing:'-0.01em' }}>{meta.artist}</div>
          <div style={{ fontFamily:'"JetBrains Mono",monospace',fontSize:10,opacity:0.4,marginTop:1 }}>— {meta.title}</div>
        </div>
        <div style={{ fontFamily:'"JetBrains Mono",monospace',fontSize:10,opacity:0.35,transition:'opacity 0.2s' }}
          onMouseEnter={e=>e.currentTarget.style.opacity=0.7}
          onMouseLeave={e=>e.currentTarget.style.opacity=0.35}>
          {expanded?'[ − ]':'[ + ]'}
        </div>
      </div>

      {/* ── Expanded player — cassette UI ── */}
      <div style={{ maxHeight:expanded?320:0,overflow:'hidden',transition:'max-height 0.55s cubic-bezier(.7,0,.2,1)' }}>
        <div style={{ paddingTop:20 }}>
          {/* cassette shell */}
          <div style={{ position:'relative',background:'#111',border:`1px solid ${fg}1a`,borderRadius:6,padding:'16px 20px 14px' }}>
            {/* corner screws */}
            {[[true,true],[true,false],[false,true],[false,false]].map(([isTop,isLeft],i)=>(
              <div key={i} style={{ position:'absolute',top:isTop?7:'auto',bottom:isTop?'auto':7,left:isLeft?7:'auto',right:isLeft?'auto':7,width:7,height:7,borderRadius:'50%',border:`1px solid ${fg}25` }}>
                <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center' }}>
                  <div style={{ width:3,height:0.5,background:`${fg}30`,transform:'rotate(45deg)' }}/>
                </div>
              </div>
            ))}
            {/* label strip */}
            <div style={{ display:'flex',justifyContent:'space-between',marginBottom:14,fontFamily:'"JetBrains Mono",monospace',fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase' }}>
              <span style={{ color:accent,opacity:0.8 }}>BROCCOLI TAPE Co.</span>
              <span style={{ color:fg,opacity:0.32 }}>SIDE A · C-60</span>
            </div>
            {/* tape window */}
            <div style={{ background:'#080808',border:`1px solid ${fg}0e`,borderRadius:3,padding:'14px 10px',display:'flex',alignItems:'center',gap:8,marginBottom:14 }}>
              <Reel playing={playing} accent={accent} fg={fg} bg='#080808' size={54} fillRatio={progress/100}/>
              {/* center: tape guides + song info */}
              <div style={{ flex:1,display:'flex',flexDirection:'column',justifyContent:'space-between',alignSelf:'stretch',padding:'4px 0' }}>
                <div style={{ height:2,background:`${fg}18`,borderRadius:1,position:'relative',overflow:'hidden' }}>
                  {playing&&<div style={{ position:'absolute',top:0,left:'-30%',height:'100%',width:'30%',background:`${fg}55`,animation:'tapescan 0.9s linear infinite' }}/>}
                </div>
                <div style={{ textAlign:'center',padding:'8px 0' }}>
                  <div style={{ fontSize:12,fontWeight:500,letterSpacing:'-0.01em' }}>{meta.artist}</div>
                  <div style={{ fontFamily:'"JetBrains Mono",monospace',fontSize:10,opacity:0.38,marginTop:3,fontStyle:'italic' }}>{meta.title}</div>
                </div>
                <div style={{ height:2,background:`${fg}18`,borderRadius:1,position:'relative',overflow:'hidden' }}>
                  {playing&&<div style={{ position:'absolute',top:0,left:'-30%',height:'100%',width:'30%',background:`${fg}55`,animation:'tapescan 0.9s linear infinite 0.45s' }}/>}
                </div>
              </div>
              <Reel playing={playing} accent={accent} fg={fg} bg='#080808' size={54} fillRatio={1-progress/100} reverse/>
            </div>
            {/* controls + progress */}
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <button onClick={e=>{e.stopPropagation();setPlaying(p=>!p);}}
                style={{ flexShrink:0,width:32,height:32,borderRadius:'50%',background:'transparent',border:`1px solid ${fg}44`,color:fg,fontFamily:'inherit',fontSize:12,cursor:'none',display:'flex',alignItems:'center',justifyContent:'center',transition:'border-color 0.2s,color 0.2s' }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=accent;e.currentTarget.style.color=accent;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=`${fg}44`;e.currentTarget.style.color=fg;}}>
                {playing?'⏸':'▶'}
              </button>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex',justifyContent:'space-between',fontFamily:'"JetBrains Mono",monospace',fontSize:9,opacity:0.35,marginBottom:5 }}>
                  <span>{timeStr}</span><span>{durStr}</span>
                </div>
                <div style={{ height:2,background:`${fg}18`,borderRadius:1,position:'relative' }}>
                  <div style={{ position:'absolute',left:0,top:0,height:'100%',width:`${progress}%`,background:accent,borderRadius:1,transition:'width 0.1s' }}/>
                </div>
              </div>
            </div>
          </div>
          <div style={{ marginTop:8,fontFamily:'"JetBrains Mono",monospace',fontSize:9,letterSpacing:'0.08em',opacity:0.22,textTransform:'uppercase' }}>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Home Page ─────────────────────────────────────────────────────────
function HomePage({ lang, scrollY, setCursor, navigateTo, accent, fg, bg, audioPlaying, setAudioPlaying, audioProgress, audioDuration, audioMeta }) {
  const t = (zh, en) => lang==='中' ? zh : en;
  return (
    <div>
      <section style={{ minHeight:'100vh', padding:'90px 32px 60px', display:'flex', flexDirection:'column', justifyContent:'space-between', position:'relative' }}>
        <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', opacity:0.5, display:'flex', justifyContent:'space-between' }}>
          <div style={{ display:'flex', gap:6 }}>
            {[['about',t('关于','ABOUT')],['work',t('作品','WORK')],['photos',t('影像','IMAGES')],['contact',t('联系','CONTACT')]].map(([k,l]) => (
              <span key={k} onClick={()=>navigateTo(k)} style={{ cursor:'none', padding:'0 6px', transition:'color 0.2s' }}
                onMouseEnter={e=>{e.target.style.color=accent;e.target.style.opacity=1}}
                onMouseLeave={e=>{e.target.style.color=fg;e.target.style.opacity=0.5}}
              >[ {l} ]</span>
            ))}
          </div>
          <span>{t('滚动 ↓','SCROLL ↓')}</span>
        </div>
        <div className="home-broccoli-wrap" style={{ position:'absolute', right:'4%', top:'50%', transform:'translateY(-50%)', width:'40vw', maxWidth:600, height:'70vh', maxHeight:700, pointerEvents:'none', opacity:0.95 }}>
          <Broccoli3D />
        </div>
        <div style={{ marginTop:'auto', position:'relative', zIndex:2 }}>
          <div className="home-hero-title" style={{ fontSize:'clamp(80px,14vw,220px)', lineHeight:0.82, fontWeight:800, letterSpacing:'-0.05em' }}>
            <MouseWarpText text={t('侯雨超','HOU YUCHAO')} fontSize="inherit" color={fg} weight={800} intensity={t('侯雨超','HOU YUCHAO').length>5?18:30} />
          </div>
          <div style={{ fontSize:'clamp(80px,14vw,220px)', lineHeight:0.82, fontWeight:200, letterSpacing:'-0.05em', color:accent, fontStyle:'italic' }}>
            <MouseWarpText text={t('又叫花椰菜.','aka broccoli.')} fontSize="inherit" color={accent} weight={200} italic intensity={20} />
          </div>
          <div className="home-info-grid" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:24, marginTop:60, fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.06em', textTransform:'uppercase', maxWidth:920 }}>
            {[[t('身份','IS'),t('计算机大二学生','CS SOPHOMORE')],[t('地点','IN'),t('长治学院 / 山西','CHANGZHI U / SHANXI')],[t('状态','STATUS'),<span style={{color:accent}}>● {t('在读 / 在做','STUDYING / MAKING')}</span>],[t('寻找','SEEKING'),t('好奇的合作者','CURIOUS COLLABORATORS')]].map(([k,v],i) => (
              <div key={i}><div style={{opacity:0.4,marginBottom:6}}>* {k}</div><div>{v}</div></div>
            ))}
          </div>
          <div style={{ display:'flex', gap:16, marginTop:40 }}>
            {[['about',t('了解我 →','ABOUT ME →')],['work',t('看作品 →','MY WORK →')]].map(([k,l]) => (
              <button key={k} onClick={()=>navigateTo(k)} style={{ background:'transparent', border:`1px solid ${fg}44`, color:fg, padding:'12px 24px', fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.08em', cursor:'none', textTransform:'uppercase', transition:'border-color 0.2s,color 0.2s' }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=accent;e.currentTarget.style.color=accent}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=`${fg}44`;e.currentTarget.style.color=fg}}
              >{l}</button>
            ))}
          </div>
          <FilmPlayer accent={accent} fg={fg} bg={bg} lang={lang} playing={audioPlaying} setPlaying={setAudioPlaying} progress={audioProgress} duration={audioDuration} meta={audioMeta} />
        </div>
      </section>
      <div style={{ borderTop:`1px solid ${fg}22`, borderBottom:`1px solid ${fg}22`, padding:'22px 0', overflow:'hidden', whiteSpace:'nowrap', position:'relative', zIndex:3 }}>
        <div style={{ display:'inline-block', fontSize:38, fontWeight:200, fontStyle:'italic', letterSpacing:'-0.02em', animation:'marqueeM 38s linear infinite' }}>
          {Array(6).fill(0).map((_,i) => (
            <span key={i} style={{marginRight:60}}>
              {t('— 长治的神人','— a code-poet from Changzhi')}
              <span style={{color:accent,margin:'0 24px'}}>✺</span>
              {t('黑白胶片爱好者','B&W film enjoyer')}
              <span style={{color:accent,margin:'0 24px'}}>✺</span>
              {t('2006 年生','born 2006')}
              <span style={{color:accent,margin:'0 24px'}}>✺</span>
            </span>
          ))}
        </div>
      </div>
      <section style={{ padding:'60px 32px 40px' }}>
        <Terminal lang={lang} accent={accent} fg={fg} bg={bg} />
        <div style={{ marginTop:48, display:'flex', justifyContent:'space-between', fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4 }}>
          <div>© 2026 / HOU.YUCHAO · 花椰菜</div>
          <div>{t('于长治建造','BUILT IN CHANGZHI')}</div>
          <div>{t('无追踪 / 无 cookie','NO COOKIES · NO TRACKING')}</div>
        </div>
      </section>
    </div>
  );
}

// ── About Page ────────────────────────────────────────────────────────
function AboutPage({ lang, accent, fg, bg }) {
  const t = (zh, en) => lang==='中' ? zh : en;
  return (
    <div style={{ minHeight:'100vh', padding:'140px 32px 120px' }}>

      <RevealBlock tag="div" delay={0} style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5, marginBottom:60 }}>
        §02 — <Scrambled text={t('关于','ABOUT')} duration={800} />
      </RevealBlock>

      <div className="about-grid" style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:60 }}>
        {/* left */}
        <div>
          <RevealWords tag="h1" delay={0.1} style={{ fontSize:'clamp(64px,10vw,120px)', fontWeight:800, letterSpacing:'-0.05em', lineHeight:0.85, margin:'0 0 48px' }}>
            {t('关于','ABOUT')}
            <span style={{ color:accent }}>.</span>
          </RevealWords>

          <div style={{ display:'grid', gap:14, fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.06em', textTransform:'uppercase' }}>
            {[
              ['LOC','CHANGZHI · SHANXI'],['SCH',t('长治学院','CHANGZHI U')],
              ['MAJOR',t('计算机科学','COMPUTER SCIENCE')],['YEAR',t('大二 · 2024 入学','SOPHOMORE / SINCE 2024')],
              ['Y.O.B','2006'],['ALIAS','花椰菜 / BROCCOLI'],['SPK','中文 · ENGLISH'],['TYPE','ENTP-T'],
            ].map(([k,v],i) => (
              <RevealBlock key={i} tag="div" delay={0.2 + i * 0.06} style={{ display:'flex', justifyContent:'space-between', borderBottom:`1px solid ${fg}22`, paddingBottom:8 }}>
                <span style={{opacity:0.4}}>{k}</span><span>{v}</span>
              </RevealBlock>
            ))}
          </div>
        </div>

        {/* right */}
        <div>
          <RevealWords tag="p" delay={0.15}
            style={{ fontSize:'clamp(28px,3.4vw,48px)', lineHeight:1.3, margin:'0 0 32px', fontWeight:200, letterSpacing:'-0.01em' }}>
            {t('我叫 侯雨超，朋友们叫我 花椰菜。在 长治学院 念计算机，大二。',
               "I'm Hou Yuchao; my friends call me Broccoli. Studying CS at Changzhi University — sophomore year.")}
          </RevealWords>

          <RevealBlock tag="p" delay={0.55} style={{ fontSize:17, lineHeight:1.7, opacity:0.75, margin:'0 0 18px', maxWidth:680 }}>
            {t('白天写代码，晚上拍照、看电影、听老电子。代码让我学会精确，胶片让我学会等待 — 我现在还分不清这两件事到底谁更难。',
               "I write code by day; at night I shoot photos, watch films, listen to old electronic music. Code teaches me to be precise; film teaches me to wait. I still can't tell which is harder.")}
          </RevealBlock>

          <RevealBlock tag="p" delay={0.68} style={{ fontSize:17, lineHeight:1.7, opacity:0.75, margin:'0 0 18px', maxWidth:680 }}>
            {t('我喜欢做小工具，写一些没人读的短文，在凌晨四点的长治街道上走来走去。被朋友叫"花椰菜"是因为大一的一次食堂事故，我拒绝细说。',
               "I make small tools, write essays nobody reads, and walk Changzhi at 4 a.m. The \"Broccoli\" nickname comes from a freshman-year cafeteria incident I refuse to elaborate on.")}
          </RevealBlock>

          <RevealBlock tag="p" delay={0.80} style={{ fontSize:17, lineHeight:1.7, opacity:0.75, margin:'0 0 48px', maxWidth:680 }}>
            {t('如果你也对这些东西有兴趣 — 写邮件给我，我读完每一封。',
               'If any of this resonates — write me. I read every email.')}
          </RevealBlock>

          <RevealBlock tag="div" delay={0.90} style={{ padding:24, border:`1px solid ${fg}22`, position:'relative' }}>
            <div style={{ position:'absolute', top:-10, left:20, background:bg, padding:'0 12px', fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', color:accent }}>
              ● {t('当下 / NOW','NOW')}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24, fontSize:14 }}>
              {[[t('在读','READING'),`《${t('深入理解计算机系统','CSAPP')}》`],[t('在听','LISTENING'),t('坂本龙一 · async','Ryuichi Sakamoto · async')],[t('在做','MAKING'),t('这个网站','This site')]].map(([k,v],i) => (
                <div key={i}>
                  <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5, marginBottom:8 }}>{k}</div>
                  <div>{v}</div>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </div>

      {/* Toolkit */}
      <div style={{ marginTop:120, borderTop:`1px solid ${fg}22`, paddingTop:60 }}>
        <RevealBlock tag="div" delay={0} style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5, marginBottom:40 }}>
          §02.1 — {t('工具箱','TOOLKIT')}
        </RevealBlock>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:48 }}>
          {[
            [t('语言','LANGUAGES'), ['JavaScript','Python','Java','C','SQL']],
            [t('框架','FRAMEWORKS'), ['React','Vue 3','Node.js','Express']],
            [t('工具','TOOLS'),     ['Git','Figma','MongoDB','Vercel','VS Code']],
          ].map(([cat,items],ci) => (
            <RevealBlock key={ci} tag="div" delay={0.1 + ci * 0.15}>
              <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4, marginBottom:20 }}>{cat}</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
                {items.map((item,ii) => (
                  <RevealBlock key={ii} tag="span" delay={0.15 + ci*0.15 + ii*0.06}
                    style={{ border:`1px solid ${fg}33`, padding:'8px 14px', fontFamily:'"JetBrains Mono",monospace', fontSize:12, letterSpacing:'0.06em', display:'inline-block', transition:'border-color 0.2s, color 0.2s' }}
                    onMouseEnter={e=>{ e.currentTarget.style.borderColor=accent; e.currentTarget.style.color=accent; }}
                    onMouseLeave={e=>{ e.currentTarget.style.borderColor=`${fg}33`; e.currentTarget.style.color=fg; }}>
                    {item}
                  </RevealBlock>
                ))}
              </div>
            </RevealBlock>
          ))}
        </div>
      </div>

      <div style={{ marginTop:100, borderTop:`1px solid ${fg}22`, paddingTop:32, display:'flex', justifyContent:'space-between', fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4 }}>
        <div>© 2026 / HOU.YUCHAO · 花椰菜</div><div>{t('于长治建造','BUILT IN CHANGZHI')}</div>
      </div>
    </div>
  );
}

// ── Work Page ─────────────────────────────────────────────────────────
function WorkPage({ lang, setCursor, accent, fg, bg }) {
  const { useState } = React;
  const t = (zh, en) => lang==='中' ? zh : en;
  const [openWork, setOpenWork] = useState(null);
  const [hoveredWork, setHoveredWork] = useState(null);
  const works = [
    { n:'01', title:t('校园活动小程序','Campus Mini-App'), year:'2025', tag:t('全栈 / Full-stack','Full-stack'), stack:['Vue3','Node.js','MongoDB','WeChat API'], description:t('为长治学院学生社团做的一个微信小程序，聚合各社团活动、报名、签到。第一次完整地从需求到部署走通了一遍流程，被自己之前写过的 bug 折磨了 17 次。','A WeChat mini-program for Changzhi University clubs — events, sign-ups, check-ins. First time I shipped a full stack end-to-end. Got owned by my own bugs 17 times.'), role:t('独立设计与开发','Solo design & dev') },
    { n:'02', title:t('黑白胶片日记 / 2024','B&W Diary / 2024'), year:'2024—', tag:t('摄影 / Photography','Photography'), stack:['iPhone','VSCO','Lightroom'], description:t('一年来用手机拍下的剪影、光线、不在场的人。慢慢学会了"等"这个动作 — 等光、等人走过、等自己安静下来。','A year of silhouettes, light, and absent people, all shot on a phone. Slowly learning the verb "to wait" — for light, for people to pass, for myself to settle.'), role:t('全部都是我自己拍的','All shot by me') },
    { n:'03', title:t('数据结构可视化','DS Visualizer'), year:'2025', tag:t('教学工具 / Edu','Edu Tool'), stack:['React','Canvas','D3'], description:t('上"数据结构"课时给自己写的小工具 — 红黑树、哈希、图算法都能看到每一步。后来发给同学们用，意外有人喜欢。','A tool I wrote during my Data Structures class to actually see what was happening — red-black trees, hashing, graph algos, step by step. Shared it with classmates. People liked it. Surprise.'), role:t('独立开发','Solo dev') },
    { n:'04', title:t('花椰菜笔记','Broccoli Notes'), year:'2024—', tag:t('写作 / Writing','Writing'), stack:['Markdown','Vercel',t('耐心','patience')], description:t('断断续续写的一些短文 — 关于代码、电影、夜里的长治。没人订阅也没关系，我只是需要一个地方把想法摔在地板上看清楚。','Short essays I write off and on — about code, films, Changzhi at night. Nobody subscribes and that\'s fine. I just need a place to throw ideas on the floor and look at them.'), role:t('一个人，一台电脑','One person, one laptop') },
  ];
  return (
    <div style={{ minHeight:'100vh', padding:'140px 0 120px' }}>
      <div style={{ padding:'0 32px', marginBottom:28 }}>
        <RevealWords tag="h1" delay={0}
          style={{ fontSize:'clamp(72px,12vw,180px)', margin:0, fontWeight:800, letterSpacing:'-0.05em', lineHeight:0.9 }}>
          {t('精选','SELECTED')}
          <span style={{ color:accent }}>/</span>
          {t('作品','WORK')}
        </RevealWords>
      </div>

      <RevealBlock tag="div" delay={0.5} style={{ padding:'0 32px', marginBottom:60 }}>
        <p style={{ fontSize:18, lineHeight:1.7, opacity:0.6, maxWidth:640, fontWeight:300, margin:0 }}>
          {t('这里是我做过的一些东西。不多，但每一个都有故事。',"Some things I've built. Not many, but each one has a story.")}
        </p>
      </RevealBlock>

      {works.map((w,i) => {
        const isOpen = openWork === i;
        return (
          <div key={i} style={{ borderTop:`1px solid ${fg}22` }}>
            <div className="work-row" onClick={()=>setOpenWork(isOpen?null:i)}
              onMouseEnter={()=>{ setCursor(c=>({...c,mode:'view'})); setHoveredWork(i); }}
              onMouseLeave={()=>{ setCursor(c=>({...c,mode:'default'})); setHoveredWork(null); }}
              style={{ display:'grid', gridTemplateColumns:'80px 1fr 200px 100px', alignItems:'center', gap:32, padding:'32px', transition:'background 0.3s,color 0.3s,box-shadow 0.2s', background:isOpen?accent:'transparent', color:isOpen?bg:fg, cursor:'none', boxShadow:isOpen?`inset 4px 0 0 ${bg}`:hoveredWork===i?`inset 4px 0 0 ${accent}`:`inset 4px 0 0 transparent` }}>
              <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:12, letterSpacing:'0.06em' }}>/{w.n}</div>
              <div style={{ fontSize:'clamp(28px,4vw,56px)', fontWeight:600, letterSpacing:'-0.02em' }}>{w.title}</div>
              <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase' }}>{w.tag}</div>
              <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, textAlign:'right' }}>{w.year} {isOpen?'−':'+'}</div>
            </div>
            <div style={{ maxHeight:isOpen?640:0, overflow:'hidden', transition:'max-height 0.6s cubic-bezier(.7,0,.2,1)', background:bg }}>
              <div style={{ padding:'48px 32px 64px', display:'grid', gridTemplateColumns:'1fr 2fr', gap:72, borderTop:`1px solid ${accent}` }}>
                <div style={{ display:'grid', gap:22, alignContent:'start' }}>
                  <div>
                    <div style={{fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', opacity:0.32, marginBottom:10}}>{t('我的角色','Role')}</div>
                    <div style={{fontSize:15, fontWeight:500, letterSpacing:'-0.01em', lineHeight:1.4}}>{w.role}</div>
                  </div>
                  <div>
                    <div style={{fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', opacity:0.32, marginBottom:10}}>{t('技术栈','Stack')}</div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{w.stack.map((s,j)=><span key={j} style={{border:`1px solid ${fg}44`,padding:'4px 10px',color:accent, fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.06em'}}>{s}</span>)}</div>
                  </div>
                  <div>
                    <div style={{fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', opacity:0.32, marginBottom:10}}>{t('年份','Year')}</div>
                    <div style={{fontSize:15, fontWeight:500, letterSpacing:'-0.01em'}}>{w.year}</div>
                  </div>
                </div>
                <div>
                  <p style={{ fontFamily:'"Noto Serif SC","Inter","PingFang SC",serif', fontSize:20, lineHeight:1.65, fontWeight:400, margin:'0 0 28px', letterSpacing:'0.01em', color:`${fg}e6` }}>{w.description}</p>
                  <div style={{ display:'flex', gap:20, fontSize:13, fontWeight:500, letterSpacing:'0.02em' }}>
                    <a href="#" style={{color:accent,textDecoration:'none',borderBottom:`1px solid ${accent}`, paddingBottom:3}}>{t('查看 →','View →')}</a>
                    <a href="#" style={{color:fg,opacity:0.5,textDecoration:'none',borderBottom:`1px solid ${fg}44`, paddingBottom:3}}>{t('源代码 →','Source →')}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ borderTop:`1px solid ${fg}22` }} />
      <div style={{ margin:'80px 32px 0', borderTop:`1px solid ${fg}22`, paddingTop:32, display:'flex', justifyContent:'space-between', fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4 }}>
        <div>© 2026 / HOU.YUCHAO · 花椰菜</div><div>{t('于长治建造','BUILT IN CHANGZHI')}</div>
      </div>
    </div>
  );
}

// ── Photos Page ───────────────────────────────────────────────────────
function PhotosPage({ lang, setCursor, accent, fg, bg }) {
  const { useState, useEffect } = React;
  const [lightbox, setLightbox] = useState(null);
  const [lbVisible, setLbVisible] = useState(false);
  const t = (zh, en) => lang==='中' ? zh : en;
  const photos = [
    { src:'photos/01-arch-silhouette.jpg', caption:t('青岛','Barcelona / arch') },
    { src:'photos/02-arch-three.jpg',      caption:t('三人 · 不识','three strangers') },
    { src:'photos/03-qpic.jpg',            caption:t('独自 · 看橱窗','alone with a window') },
    { src:'photos/04-rose-window.jpg',     caption:t('教堂 · 玫瑰窗','cathedral / rose window') },
    { src:'photos/05-airplane-window.jpg', caption:t('出口 / EXIT','exit') },
    { src:'photos/06-airport-sunset.jpg',  caption:t('机场日落','airport sunrise') },
  ];

  const openLightbox = (photo) => {
    const idx = photos.findIndex(p => p.src === photo.src);
    setLightbox({ photo, index: idx >= 0 ? idx : 0 });
    setTimeout(() => setLbVisible(true), 10);
  };

  const closeLightbox = () => {
    setLbVisible(false);
    setTimeout(() => setLightbox(null), 400);
  };

  const go = (dir) => {
    if (!lightbox) return;
    const nextIdx = (lightbox.index + dir + photos.length) % photos.length;
    setLightbox({ photo: photos[nextIdx], index: nextIdx });
  };

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  return (
    <div className="photos-carousel-wrap" style={{ minHeight:'100vh', padding:'140px 0 100px' }}>
      <div style={{ padding:'0 32px', marginBottom:60 }}>
        <RevealBlock tag="div" delay={0} style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5, marginBottom:16 }}>
          §03 — {t('影像 / IMAGES','IMAGES')}
        </RevealBlock>
        <RevealWords tag="h1" delay={0.1}
          style={{ fontSize:'clamp(64px,10vw,140px)', margin:0, fontWeight:200, fontStyle:'italic', letterSpacing:'-0.04em', lineHeight:0.95 }}>
          {t('用','The world, in ')}
          <span style={{ color:accent, fontWeight:800, fontStyle:'normal' }}>{t('黑白','black & white')}</span>
          {t('看世界。','.')}
        </RevealWords>
        <RevealBlock tag="p" delay={0.6} style={{ fontSize:16, lineHeight:1.7, opacity:0.5, maxWidth:500, margin:'20px 0 0', fontFamily:'"JetBrains Mono",monospace', letterSpacing:'0.04em' }}>
          {t('悬停暂停 · 松开继续 · 点击放大','hover to pause · release to continue · click to enlarge')}
        </RevealBlock>
      </div>
      <VerticalCarousel photos={photos} accent={accent} fg={fg} bg={bg} setCursor={setCursor} onPhotoClick={openLightbox} />
      <div style={{ margin:'80px 32px 0', borderTop:`1px solid ${fg}22`, paddingTop:32, display:'flex', justifyContent:'space-between', fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4 }}>
        <div>© 2026 / HOU.YUCHAO · 花椰菜</div><div>{t('于长治建造','BUILT IN CHANGZHI')}</div>
      </div>

      {lightbox && (
        <div
          onClick={closeLightbox}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000,
            background: 'rgba(10,10,10,0.94)',
            backdropFilter: 'blur(14px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: lbVisible ? 1 : 0,
            transition: 'opacity 0.4s linear',
            cursor: 'none'
          }}
        >
          <div onClick={closeLightbox} style={{ position:'absolute',top:20,right:28,fontSize:32,cursor:'none',color:fg,opacity:0.5,transition:'opacity 0.2s',padding:8}} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=0.5}>×</div>

          <div onClick={(e)=>{e.stopPropagation();go(-1);}} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:42,cursor:'none',color:fg,opacity:0.35,padding:24,transition:'opacity 0.2s'}} onMouseEnter={e=>e.currentTarget.style.opacity=0.8} onMouseLeave={e=>e.currentTarget.style.opacity=0.35}>‹</div>

          <div onClick={(e)=>{e.stopPropagation();go(1);}} style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',fontSize:42,cursor:'none',color:fg,opacity:0.35,padding:24,transition:'opacity 0.2s'}} onMouseEnter={e=>e.currentTarget.style.opacity=0.8} onMouseLeave={e=>e.currentTarget.style.opacity=0.35}>›</div>

          <div onClick={e=>e.stopPropagation()} style={{ transform: lbVisible ? 'scale(1)' : 'scale(0.88)', transition: 'transform 0.4s linear', position:'relative' }}>
            <img
              src={lightbox.photo.src}
              alt={lightbox.photo.caption}
              style={{ maxWidth:'88vw', maxHeight:'82vh', objectFit:'contain', display:'block', boxShadow:'0 24px 80px rgba(0,0,0,0.6)' }}
            />
            <div style={{ position:'absolute', bottom:-36, left:0, right:0, textAlign:'center', fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:accent, opacity:0.9 }}>
              {lightbox.photo.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Contact Page ──────────────────────────────────────────────────────
function ContactPage({ lang, setCursor, accent, fg, bg }) {
  const t = (zh, en) => lang==='中' ? zh : en;
  return (
    <div style={{ minHeight:'100vh', padding:'140px 32px 80px' }}>
      <RevealBlock tag="div" delay={0} style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5, marginBottom:24 }}>
        §04 — {t('通道','CHANNELS')}
      </RevealBlock>

      <RevealWords tag="h1" delay={0.1}
        style={{ fontSize:'clamp(80px,16vw,240px)', margin:'0 0 32px', fontWeight:800, letterSpacing:'-0.05em', lineHeight:0.85 }}>
        {t('打个','SAY')}
        <span style={{ color:accent, fontStyle:'italic', fontWeight:200 }}>{t(' 招呼.',' hi.')}</span>
      </RevealWords>

      <RevealBlock tag="p" delay={0.55}
        style={{ fontSize:18, lineHeight:1.7, opacity:0.6, maxWidth:560, margin:'0 0 60px', fontWeight:300 }}>
        {t('最好的联系方式是邮件，我每封都读。社交平台也行，不过邮件更直接一点。',
           "Email is best — I read every one. Social works too, but email feels more intentional.")}
      </RevealBlock>

      <div className="contact-grid" style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', borderTop:`1px solid ${fg}22` }}>
        {[['EMAIL','1503446470@163.com','mailto:15034464670@163.com'],['WECHAT','15034464670','#'],['GITHUB','@houyuchao','#'],['INSTAGRAM','@broccoli.cz','#']].map(([k,v,h],i) => (
          <RevealBlock key={i} tag="a" href={h} delay={0.65 + i * 0.1}
            onMouseEnter={()=>setCursor(c=>({...c,mode:'view'}))} onMouseLeave={()=>setCursor(c=>({...c,mode:'default'}))}
            style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'40px 32px', borderBottom:`1px solid ${fg}22`, borderRight:i%2===0?`1px solid ${fg}22`:'none', color:fg, textDecoration:'none', transition:'background 0.3s' }}
            onMouseOver={e=>{e.currentTarget.style.background=`${accent}11`}}
            onMouseOut={e=>{e.currentTarget.style.background='transparent'}}
          >
            <div>
              <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, letterSpacing:'0.1em', opacity:0.5, marginBottom:8 }}>{k}</div>
              <div style={{ fontSize:26, fontWeight:500 }}>{v}</div>
            </div>
            <div style={{ fontSize:32, color:accent }}>↗</div>
          </RevealBlock>
        ))}
      </div>

      <RevealBlock tag="section" delay={1.1} style={{ paddingTop:80 }}>
        <Terminal lang={lang} accent={accent} fg={fg} bg={bg} />
      </RevealBlock>
      <div style={{ marginTop:48, display:'flex', justifyContent:'space-between', fontFamily:'"JetBrains Mono",monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.4 }}>
        <div>© 2026 / HOU.YUCHAO · 花椰菜</div>
        <div>{t('于长治建造','BUILT IN CHANGZHI')}</div>
        <div>{t('无追踪 / 无 cookie','NO COOKIES · NO TRACKING')}</div>
      </div>
    </div>
  );
}

// ── Terminal ──────────────────────────────────────────────────────────
function Terminal({ lang, accent, fg, bg }) {
  const { useState, useRef } = React;
  const t = (zh, en) => lang==='中' ? zh : en;
  const [lines, setLines] = useState(['$ welcome to broccoli.shell — try `help`']);
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const commands = {
    help:    () => ['available commands:','  whoami       — who is broccoli?','  now          — what is he up to?','  fortune      — random thought','  contact      — channels','  ascii        — broccoli','  rave         — ???','  clear        — clear screen'],
    whoami:  () => ['hou yuchao / 侯雨超','aka broccoli / 花椰菜','cs sophomore @ changzhi university','born 2006, located in shanxi, china'],
    now:     () => ['> reading: csapp','> listening: ryuichi sakamoto — async','> making: this website','> wishing for: more sleep'],
    fortune: () => { const f=['"the work is the work."','"slow is smooth, smooth is fast."','"every bug is a love letter from your past self."','"shoot what makes you stop walking."','"花椰菜也是菜."']; return [f[Math.floor(Math.random()*f.length)]]; },
    contact: () => ['email     broccoli@yuchao.studio','wechat    huayecai_2003','github    @houyuchao'],
    ascii:   () => ['         .-\"\"\"\"\"-.',' /  ___    \\',' /  /   \\    \\','|  |  o  |    |',' \\  \\___/    /',' \\___|_____/','     |||','     |||'],
    clear:   () => null,
  };
  const run = (cmd) => {
    const tr = cmd.trim().toLowerCase();
    if (!tr) return;
    if (tr==='clear') { setLines([]); return; }
    if (tr==='rave') {
      const el = document.getElementById('rave-style');
      if (el) {
        el.remove();
        setLines([...lines, `$ ${cmd}`,
          '> rave mode: OFF',
          '> 已恢复正常。花椰菜冷静了。',
        ]);
      } else {
        const s = document.createElement('style');
        s.id = 'rave-style';
        s.textContent = [
          '@keyframes raveHue{',
          '  0%  {filter:hue-rotate(0deg)   saturate(4) brightness(1.08)}',
          '  33% {filter:hue-rotate(120deg) saturate(5) brightness(1.12)}',
          '  66% {filter:hue-rotate(240deg) saturate(4) brightness(1.08)}',
          '  100%{filter:hue-rotate(360deg) saturate(4) brightness(1.08)}',
          '}',
          'html{animation:raveHue 0.45s linear infinite!important}',
        ].join('');
        document.head.appendChild(s);
        setLines([...lines, `$ ${cmd}`,
          '> ░░░░░░░░░░░░░░░░░░░░░░░░',
          '> ░  ✦  R A V E  M O D E  ░',
          '> ░░░░░░░░░░░░░░░░░░░░░░░░',
          '> 花椰菜变迷幻了 !!',
          "> type 'rave' again to stop",
        ]);
      }
      return;
    }
    const next = [...lines, `$ ${cmd}`];
    if (commands[tr]) { const out=commands[tr](); if (out) next.push(...out); }
    else next.push(`command not found: ${tr}. try \`help\`.`);
    setLines(next);
  };
  return (
    <div className="terminal" onClick={()=>inputRef.current&&inputRef.current.focus()} style={{ border:`1px solid ${fg}22`, padding:24, fontFamily:'"JetBrains Mono",monospace', fontSize:13, minHeight:240, cursor:'none' }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16, paddingBottom:12, borderBottom:`1px solid ${fg}22`, fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', opacity:0.5 }}>
        <span>● broccoli.shell — {t('点这里输入命令','click to type a command')}</span><span>v1.0.3</span>
      </div>
      {lines.map((l,i)=><div key={i} style={{color:l.startsWith('$')?accent:fg,opacity:l.startsWith('$')?1:0.8,lineHeight:1.6,whiteSpace:'pre'}}>{l}</div>)}
      <div style={{ display:'flex', alignItems:'center', marginTop:8 }}>
        <span style={{ color:accent, marginRight:8 }}>$</span>
        <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{ if(e.key==='Enter'){run(input);setInput('');} }}
          placeholder={t('输入 help 试试','type help')}
          style={{ flex:1, background:'transparent', border:'none', outline:'none', fontFamily:'inherit', fontSize:'inherit', color:fg, caretColor:accent, cursor:'none' }}
        />
      </div>
    </div>
  );
}

// ── Main Site ─────────────────────────────────────────────────────────
function MainSite() {
  const { useState, useEffect, useRef } = React;
  const [loaded, setLoaded] = useState(false);
  const [lang, setLang] = useState('中');
  const [time, setTime] = useState('');
  const [scrollY, setScrollY] = useState(0);
  const [cursor, setCursor] = useState({ x:-200, y:-200, mode:'default' });
  const [page, setPage] = useState('home');
  const [curtain, setCurtain] = useState('idle');
  const [curtainLabel, setCurtainLabel] = useState('');

  // ── 全局音频：跨页面持续播放 ─────────────────────────────────────────
  const audioSrc = "audio/That's What I Like - Bruno Mars.mp3";
  const audioRef = useRef(null);
  const [audioPlaying,  setAudioPlaying]  = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioMeta,     setAudioMeta]     = useState({ title:'···', artist:'···' });

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audioRef.current = audio;
    audio.onloadedmetadata = () => setAudioDuration(audio.duration);
    audio.ontimeupdate = () => { if (audio.duration) setAudioProgress(audio.currentTime / audio.duration * 100); };
    audio.onended = () => { setAudioPlaying(false); setAudioProgress(0); };
    const name = decodeURIComponent(audioSrc.split('/').pop().replace(/\.[^.]+$/, ''));
    const parts = name.split(' - ');
    setAudioMeta(parts.length >= 2 ? { title:parts.slice(0,-1).join(' - '), artist:parts[parts.length-1] } : { title:name, artist:'' });
    return () => { audio.pause(); audio.src = ''; };
  }, []);
  useEffect(() => {
    if (!audioRef.current) return;
    audioPlaying ? audioRef.current.play().catch(()=>{}) : audioRef.current.pause();
  }, [audioPlaying]);

  const bg='#0A0A0A', fg='#F5F5F0', accent='#B8FF3D';
  const t = (zh,en) => lang==='中' ? zh : en;
  const pageLabels = { home:t('首页','HOME'), about:t('关于','ABOUT'), work:t('作品','WORK'), photos:t('影像','IMAGES'), contact:t('联系','CONTACT') };

  useEffect(() => {
    const tick=()=>{setTime(new Date().toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'}));};
    tick(); const id=setInterval(tick,1000); return()=>clearInterval(id);
  },[]);
  useEffect(() => {
    const onScroll=()=>setScrollY(window.scrollY);
    const onMove=(e)=>setCursor(c=>({...c,x:e.clientX,y:e.clientY}));
    window.addEventListener('scroll',onScroll); window.addEventListener('mousemove',onMove);
    return()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('mousemove',onMove);};
  },[]);

  const navigateTo = (target) => {
    if (target===page || curtain!=='idle') return;
    setCurtainLabel(pageLabels[target]||target.toUpperCase());
    setCurtain('covering');
    setTimeout(()=>{ setPage(target); window.scrollTo(0,0); setCurtain('exiting'); setTimeout(()=>setCurtain('idle'),560); },760);
  };
  const switchLang = () => {
    if (curtain!=='idle') return;
    setCurtainLabel('');
    setCurtain('covering');
    setTimeout(()=>{ setLang(l=>l==='中'?'EN':'中'); setCurtain('exiting'); setTimeout(()=>setCurtain('idle'),520); },700);
  };

  const curtainT = curtain==='idle'?'translateY(100%)':curtain==='covering'?'translateY(0)':'translateY(-100%)';
  const navItems=[['about',t('关于','ABOUT')],['work',t('作品','WORK')],['photos',t('影像','IMAGES')],['contact',t('联系','CONTACT')]];
  const isBig = cursor.mode==='view'||cursor.mode==='pause';
  const cursorLabel = cursor.mode==='view'?t('展开','OPEN'):cursor.mode==='pause'?'PAUSE':'';

  return (
    <div className="site-root" style={{ color:fg, fontFamily:'"Inter","PingFang SC",-apple-system,sans-serif', minHeight:'100vh', cursor:'none' }}>
      {!loaded && <LoadingScreen onDone={()=>setLoaded(true)} />}
      <DynamicBackground />
      <div style={{ position:'fixed',inset:0,zIndex:1,pointerEvents:'none',background:'repeating-linear-gradient(0deg,rgba(255,255,255,0.018) 0px,rgba(255,255,255,0.018) 1px,transparent 1px,transparent 3px)' }} />

      {/* Cursor */}
      <div className="cursor-tracker" style={{ position:'fixed',left:0,top:0,zIndex:200,pointerEvents:'none',width:isBig?110:14,height:isBig?110:14,borderRadius:'50%',background:isBig?accent:fg,transform:`translate(${cursor.x-(isBig?55:7)}px,${cursor.y-(isBig?55:7)}px)`,mixBlendMode:'difference',transition:'width 0.3s,height 0.3s',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'"JetBrains Mono",monospace',fontSize:10,color:bg,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em' }}>
        {cursorLabel}
      </div>

      {/* Curtain — white leads */}
      <div style={{ position:'fixed',inset:0,zIndex:8997,background:'#F5F5F0',transform:curtainT,transition:curtain!=='idle'?'transform 0.52s cubic-bezier(.7,0,.15,1)':'none',pointerEvents:'none' }} />
      {/* Curtain — black follows */}
      <div style={{ position:'fixed',inset:0,zIndex:8998,background:'#000000',transform:curtainT,transition:curtain!=='idle'?`transform 0.52s cubic-bezier(.7,0,.15,1) ${curtain==='covering'?'0.11s':'0s'}`:'none',pointerEvents:'none' }} />
      {/* Curtain — green last */}
      <div style={{ position:'fixed',inset:0,zIndex:8999,background:accent,transform:curtainT,transition:curtain!=='idle'?`transform 0.52s cubic-bezier(.7,0,.15,1) ${curtain==='covering'?'0.22s':'0s'}`:'none',pointerEvents:curtain!=='idle'?'all':'none',display:'flex',alignItems:'center',justifyContent:'center' }}>
        {curtainLabel&&<div style={{ fontFamily:'"Inter","Noto Serif SC","PingFang SC",sans-serif',fontSize:'clamp(40px,8vw,100px)',fontWeight:800,letterSpacing:'-0.02em',color:bg,opacity:curtain==='covering'?1:0,transition:'opacity 0.2s' }}>{curtainLabel}</div>}
      </div>

      {/* Top bar */}
      <div className="top-bar" style={{ position:'fixed',top:0,left:0,right:0,zIndex:50,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 32px',fontFamily:'"JetBrains Mono",monospace',fontSize:11,letterSpacing:'0.06em',textTransform:'uppercase',background:'rgba(10,10,10,0.75)',backdropFilter:'blur(8px)',borderBottom:`1px solid ${fg}11` }}>
        <div style={{ display:'flex',gap:32,alignItems:'center' }}>
          <span onClick={()=>navigateTo('home')} style={{color:accent,cursor:'none'}}>● HOU.YUCHAO</span>
          <span style={{opacity:0.4}}>{t('花椰菜','BROCCOLI')}</span>
        </div>
        <div style={{ display:'flex',gap:28 }}>
          {navItems.map(([k,l])=>(
            <span key={k} onClick={()=>navigateTo(k)}
              style={{ opacity:page===k?1:0.4,color:page===k?accent:fg,borderBottom:page===k?`1px solid ${accent}`:'1px solid transparent',paddingBottom:2,cursor:'none',transition:'all 0.2s' }}
              onMouseEnter={e=>{if(page!==k)e.target.style.opacity=0.75;}}
              onMouseLeave={e=>{if(page!==k)e.target.style.opacity=0.4;}}
            >{l}</span>
          ))}
        </div>
        <div style={{ display:'flex',gap:24,alignItems:'center' }}>
          <span style={{opacity:0.5}}>CZ {time}</span>
          <button onClick={switchLang} style={{ background:'transparent',border:`1px solid ${fg}`,color:fg,padding:'5px 12px',fontFamily:'inherit',fontSize:11,letterSpacing:'0.08em',cursor:'none' }}>[ {lang} ]</button>
        </div>
      </div>

      {/* Page content */}
      <div style={{ position:'relative',zIndex:2,background:'rgba(10,10,10,0.82)' }}>
        {page==='home'    && <HomePage    lang={lang} scrollY={scrollY} setCursor={setCursor} navigateTo={navigateTo} accent={accent} fg={fg} bg={bg} audioPlaying={audioPlaying} setAudioPlaying={setAudioPlaying} audioProgress={audioProgress} audioDuration={audioDuration} audioMeta={audioMeta} />}
        {page==='about'   && <AboutPage   lang={lang} accent={accent} fg={fg} bg={bg} />}
        {page==='work'    && <WorkPage    lang={lang} setCursor={setCursor} accent={accent} fg={fg} bg={bg} />}
        {page==='photos'  && <PhotosPage  lang={lang} setCursor={setCursor} accent={accent} fg={fg} bg={bg} />}
        {page==='contact' && <ContactPage lang={lang} setCursor={setCursor} accent={accent} fg={fg} bg={bg} />}
      </div>

      <style>{`
        @keyframes marqueeM  { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes vscroll   { 0%{transform:translateY(0)} 100%{transform:translateY(-50%)} }
        @keyframes reelCW   { to{transform:rotate(360deg)} }
        @keyframes reelCCW  { to{transform:rotate(-360deg)} }
        @keyframes tapescan { 0%{left:-30%} 100%{left:130%} }
        ::selection { background:${accent}; color:${bg}; }
        a,button { cursor:none !important; }
        html,body { background:#0A0A0A; }
      `}</style>
    </div>
  );
}

window.MainSite = MainSite;
