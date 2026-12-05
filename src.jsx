import React,{useEffect,useMemo,useState}from'react';
import{createRoot}from'react-dom/client';
import{BookOpen,Layers,Languages,PenLine,Search,ArrowRight,ChevronLeft,Check,X,House,Bookmark,Clock3,Sparkles,Play,Shuffle,CalendarDays,Target,Mic}from'lucide-react';
import{AnimatePresence,LazyMotion,MotionConfig,domAnimation}from'motion/react';
import*as m from'motion/react-m';
import AnswerInput from './AnswerInput.jsx';
import{cards,lessons}from'./study-data.js';
import'./style.css';
import'./workbook.css';
import'./theme-palette.css';

const notes=import.meta.glob('./lezioni/*.md',{query:'?raw',import:'default',eager:true});
const sectionType={Grammar:'grammatica',Vocabulary:'vocabolario','Kanji & Kana':'kanji','Verbs & Adjectives':'verbi'};
const categoryTitle={grammatica:'Grammatica',vocabolario:'Vocabolario',kanji:'Kanji',verbi:'Verbi e aggettivi'};
const categories=[
  {id:'Tutto',name:'Ripasso misto',detail:'Un po’ di tutto, come una breve sessione libera.',icon:Shuffle},
  {id:'grammatica',name:'Grammatica',detail:'Particelle, strutture ed espressioni.',icon:BookOpen},
  {id:'vocabolario',name:'Vocabolario',detail:'Parole incontrate nelle tue lezioni.',icon:Languages},
  {id:'kanji',name:'Kanji',detail:'Lettura e significato dei caratteri.',icon:Layers},
  {id:'verbi',name:'Verbi e aggettivi',detail:'Forme, coniugazioni e descrizioni.',icon:PenLine}
];
function readStorage(key,fallback){try{return window.localStorage.getItem(key)??fallback}catch{return fallback}}
function writeStorage(key,value){try{window.localStorage.setItem(key,value)}catch{}}
const cardKeys=new WeakMap(),duplicateCounts=new Map();
cards.forEach(card=>{const base=`${card.type}|${card.source}|${card.jp}`,ordinal=duplicateCounts.get(base)||0;duplicateCounts.set(base,ordinal+1);cardKeys.set(card,`${base}|${ordinal}`)});
function progressKey(card){return cardKeys.get(card)}
function readProgress(){
 try{const current=JSON.parse(readStorage('kotoba-progress-v2','null'));if(current&&typeof current==='object')return current}catch{}
 let legacy={};try{legacy=JSON.parse(readStorage('kotoba-progress','{}'))||{}}catch{}
 const migrated={},claimed=new Set();
 for(const card of cards){if(legacy[card.jp]&&!claimed.has(card.jp)){migrated[progressKey(card)]=legacy[card.jp];claimed.add(card.jp)}}
 writeStorage('kotoba-progress-v2',JSON.stringify(migrated));return migrated;
}
function App(){
 const[section,S]=useState('La mia pratica'),[mode,M]=useState(false),[idx,I]=useState(0),[show,A]=useState(false),[filter,F]=useState('Tutto'),[query,Q]=useState(''),[lesson,L]=useState(null),[draft,D]=useState(''),[submitted,Sub]=useState(false),[theme,T]=useState(()=>readStorage('kotoba-theme','light')),[progress,P]=useState(readProgress),[sessionDeck,Deck]=useState([]);
 useEffect(()=>{const canvas={light:'#f4f4ef',dark:'#18171b',dim:'#000000'}[theme]||'#f4f4ef';document.documentElement.style.backgroundColor=canvas;document.body.style.backgroundColor=canvas;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',canvas)},[theme]);
 const menu=[['La mia pratica',House],['Argomenti',Layers],['Lezioni',Bookmark]];
 const subset=useMemo(()=>cards.filter(c=>(filter==='Tutto'||c.type===filter)&&(!query||`${c.jp} ${c.reading} ${c.it}`.toLowerCase().includes(query.toLowerCase()))),[filter,query]);
 const deck=mode?sessionDeck:subset;
 const current=mode&&idx>=deck.length?null:deck.length?deck[idx%deck.length]:null;
 const now=Date.now(),today=new Date().toDateString();
 const dueCards=cards.filter(c=>progress[progressKey(c)]&&(!progress[progressKey(c)].due||progress[progressKey(c)].due<=now));
 const freshCount=cards.filter(c=>!progress[progressKey(c)]).length;
 const dueCount=dueCards.length,studiedToday=Object.values(progress).filter(p=>p.at&&new Date(p.at).toDateString()===today).length,known=Object.values(progress).filter(p=>p.known).length;
 function start(category='Tutto',shuffle=false){
   const pool=cards.filter(c=>category==='Tutto'||c.type===category),time=Date.now(),due=pool.filter(c=>progress[progressKey(c)]&&(!progress[progressKey(c)].due||progress[progressKey(c)].due<=time)),fresh=pool.filter(c=>!progress[progressKey(c)]),upcoming=pool.filter(c=>progress[progressKey(c)]&&progress[progressKey(c)].due>time);
   function mix(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
   const ordered=[...(shuffle?mix(due):due),...(shuffle?mix(fresh):fresh),...(shuffle?mix(upcoming):upcoming)];
   Deck(ordered.slice(0,12));F(category);I(0);A(false);D('');Sub(false);L(null);M(true);
 }
 function rate(remembered){
   if(!current)return;
   const key=progressKey(current),prior=progress[key]||{},streak=remembered?(prior.streak||0)+1:0;
   const days=remembered?Math.min(30,Math.max(1,streak*streak)):0;
   const next={...progress,[key]:{known:remembered,streak,at:Date.now(),due:Date.now()+days*86400000}};
   P(next);writeStorage('kotoba-progress-v2',JSON.stringify(next));D('');Sub(false);A(false);I(idx+1>=deck.length?deck.length:idx+1);
 }
 function openSection(name){M(false);L(null);S(name);if(sectionType[name])F(sectionType[name]);if(name==='Lezioni')Q('')}
 function submitAnswer(){Sub(true);A(true)}
 function normalizeAnswer(text){return text.normalize('NFKC').toLowerCase().replace(/[\s、。,.!?！？・]/g,'')}
 const answerCorrect=!!current&&(normalizeAnswer(draft)===normalizeAnswer(current.jp)||(!!current.reading&&normalizeAnswer(draft)===normalizeAnswer(current.reading)));
 function lessonContent(item){const key=Object.keys(notes).find(k=>k.includes(String(item.n).padStart(2,'0')+'_'));return key?notes[key]:''}
 function markdown(text){return text.split('\n').map((line,i)=>{const t=line.trim();if(!t)return null;if(t.startsWith('#')){const n=Math.min(t.match(/^#+/)[0].length+1,5);return React.createElement('h'+n,{key:i},t.replace(/^#+\s*/,''))}if(t.startsWith('- '))return <p key={i} className="md-bullet">{t.slice(2)}</p>;return <p key={i}>{t}</p>})}
 const visibleLessons=lessons.filter(l=>`${l.n} ${l.title} ${l.topics}`.toLowerCase().includes(query.toLowerCase()));
 const screenKey=mode?'exercise':lesson?`lesson-${lesson.n}`:section;
 const screenMotion={initial:{opacity:0,y:10},animate:{opacity:1,y:0},exit:{opacity:0,y:-6},transition:{duration:.2,ease:'easeOut'}};
 const listMotion={hidden:{opacity:0},show:{opacity:1,transition:{staggerChildren:.045,delayChildren:.025}}};
 const itemMotion={hidden:{opacity:0,y:8},show:{opacity:1,y:0,transition:{duration:.2,ease:'easeOut'}}};
 return <div className="app" data-theme={theme}>
  <aside><div className="brand"><div className="logo">言</div><div><b>kotoba</b><small>IL TUO RIPASSO DI GIAPPONESE</small></div></div><div className="nav-label">SPAZIO DI STUDIO</div>{menu.map(([n,Icon])=><button key={n} className={'nav '+(section===n&&!mode?'active':'')} onClick={()=>openSection(n)}><Icon size={18}/>{n}{n==='Lezioni'&&<span className="count">{lessons.length}</span>}</button>)}<div className="side-bottom"><div className="streak"><Sparkles size={16}/> <span><b>{known} schede che ricordi</b><small>Progressi salvati su questo dispositivo.</small></span></div><small>Sessioni brevi, quando vuoi.<br/>Nessun account necessario.</small></div></aside>
  <main><header><div className="crumb">KOTOBA <span> / </span>{mode?'SESSIONE':lesson?'APPUNTI · LEZIONE '+lesson.n:section.toUpperCase()}</div><div className="head-right"><label className="theme-label" htmlFor="theme-select">Aspetto</label><select id="theme-select" className="theme-select" aria-label="Scegli tema" value={theme} onChange={e=>{T(e.target.value);writeStorage('kotoba-theme',e.target.value)}}><option value="light">☀ Chiaro</option><option value="dim">◐ Dim</option><option value="dark">☾ Scuro</option></select><div className="avatar">日</div></div></header>
   <AnimatePresence mode="wait" initial={false}><m.div key={screenKey} className="screen-motion" {...screenMotion}>
   {mode?<div className="exercise"><button className="back" onClick={()=>M(false)}><ChevronLeft size={17}/> Torna alla pratica</button><div className="exercise-head"><span>{current?(filter==='Tutto'?'Ripasso misto':categoryTitle[filter]):'Sessione completata'} · {Math.min(idx+1,deck.length)} di {deck.length}</span><span className="progress"><i style={{width:deck.length?`${Math.min(idx+1,deck.length)/deck.length*100}%`:'0%'}}/></span></div><div className="card"><AnimatePresence mode="wait" initial={false}>{current?<m.div key={progressKey(current)} className="study-card-content" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:.18,ease:'easeOut'}}><div className="card-top"><span className="tag">{categoryTitle[current.type]||current.type}</span><span>PROVA A RISPONDERE IN GIAPPONESE</span></div><h2>{current.it}</h2><p>Prova a dirlo a voce o a scriverlo in giapponese.</p><AnswerInput value={draft} onChange={D} onSubmit={submitAnswer} disabled={submitted}/><AnimatePresence initial={false}>{submitted&&<m.div className={'answer-feedback '+(answerCorrect?'is-correct':'is-incorrect')} role="status" initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-3}} transition={{duration:.16}}>{answerCorrect?'Esatto, ottimo!':'Confronta la tua risposta con quella corretta.'}</m.div>}</AnimatePresence><AnimatePresence initial={false}>{show&&<m.div className="answer" initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:.2,ease:'easeOut'}}><b>{current.jp}</b>{current.reading&&<span>{current.reading}</span>}<small>Fonte: {current.source.replaceAll('_',' ')}</small></m.div>}</AnimatePresence>{!show&&<m.button className="reveal" whileTap={{scale:.98}} onClick={()=>A(true)}>Mostra soluzione <ArrowRight size={17}/></m.button>}{show&&<m.div className="rating" initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:.2,delay:.04}}><m.button whileTap={{scale:.98}} onClick={()=>rate(false)}><X/> Da ripassare</m.button><m.button whileTap={{scale:.98}} onClick={()=>rate(true)}><Check/> {submitted&&!answerCorrect?'La sapevo comunque':'Lo so'}</m.button></m.div>}</m.div>:<m.div key="complete" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><h2>Sessione completata</h2><p>Hai finito le schede disponibili per questa sessione.</p><button className="primary" onClick={()=>M(false)}>Torna alla pratica</button></m.div>}</AnimatePresence></div><div className="hint"><Sparkles size={16}/> Nessuna fretta: puoi fare una pausa e riprendere quando vuoi.</div></div>
   :lesson?<div className="lesson-detail"><button className="back" onClick={()=>L(null)}><ChevronLeft size={17}/> Torna alle lezioni</button><m.div className="lesson-paper" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}}><span className="eyebrow">APPUNTI ORIGINALI · LEZIONE {String(lesson.n).padStart(2,'0')}</span><h1>{lesson.title}</h1><p className="lesson-topics">{lesson.topics}</p><div className="note-content">{markdown(lessonContent(lesson)||'Questa lezione non è presente negli appunti.')}</div></m.div></div>
   :section==='Lezioni'?<><section className="library-hero"><span className="eyebrow">IL TUO ARCHIVIO</span><h1>Appunti delle lezioni</h1><p>Consulta quello che hai visto con la tua insegnante. Per ripassare, puoi partire da qualsiasi argomento o fare una sessione libera.</p><div className="search lesson-search"><Search size={16}/><input placeholder="Cerca una lezione o un argomento…" value={query} onChange={e=>Q(e.target.value)}/></div></section><m.div className="lesson-list" variants={listMotion} initial="hidden" animate="show">{visibleLessons.map(l=><m.button key={l.n} variants={itemMotion} whileTap={{scale:.99}} className="lesson-list-card" onClick={()=>L(l)}><span className="lesson-number">{String(l.n).padStart(2,'0')}</span><span className="lesson-list-copy"><b>{l.title}</b><small>{l.topics}</small></span><ArrowRight size={17}/></m.button>)}</m.div><footer>Gli appunti sono consultabili come materiale di riferimento. La pratica resta libera.</footer></>
   :section==='Argomenti'?<><section className="library-hero"><span className="eyebrow">SCEGLI TU IL FOCUS</span><h1>Su cosa vuoi esercitarti?</h1><p>Puoi fare un ripasso misto oppure concentrarti su un argomento. Una sessione breve va benissimo.</p></section><m.div className="practice-grid" variants={listMotion} initial="hidden" animate="show">{categories.map(({id,name,detail,icon:Icon})=><m.button key={id} variants={itemMotion} whileHover={{y:-2}} whileTap={{scale:.99}} className="practice-card" onClick={()=>start(id,true)}><span className="practice-icon"><Icon size={19}/></span><span className="practice-card-copy"><b>{name}</b><small>{detail}</small></span><span className="practice-count">{cards.filter(c=>id==='Tutto'||c.type===id).length} disponibili</span><ArrowRight size={16}/></m.button>)}</m.div></>
   :<><m.section className="practice-welcome" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.25}}><div className="practice-welcome-copy"><span className="eyebrow"><CalendarDays size={14}/> IL TUO RIPASSO, TRA UNA LEZIONE E L’ALTRA</span><h1>Ogni momento è buono<br/>per un po’ di giapponese.</h1><p>Sessioni leggere per tenere vive le parole e le strutture viste a lezione. Scegli tu quanto e cosa ripassare.</p><div className="welcome-actions"><m.button className="primary" whileHover={{y:-1}} whileTap={{scale:.98}} onClick={()=>start('Tutto',true)}><Play size={16}/> Inizia una sessione breve</m.button><m.button className="outline" whileHover={{y:-1}} whileTap={{scale:.98}} onClick={()=>S('Argomenti')}>Scegli un argomento <ArrowRight size={16}/></m.button></div></div><m.div className="practice-illustration" initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{duration:.35,delay:.08}}><div className="practice-sun"/><span>少しずつ</span><small>un po’ alla volta</small></m.div></m.section><m.div className="practice-stats" variants={listMotion} initial="hidden" animate="show">{[[Target,dueCount,'da ripassare'],[BookOpen,freshCount,'schede nuove'],[Clock3,studiedToday,'ripassate oggi'],[Check,known,'che ricordi bene']].map(([Icon,value,label])=><m.div key={label} variants={itemMotion}><span className="stat-icon"><Icon size={17}/></span><span><b>{value}</b><small>{label}</small></span></m.div>)}</m.div><div className="home-lower"><m.section className="home-panel" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22,delay:.08}}><div className="panel-heading"><div><span className="eyebrow">RIPASSO LIBERO</span><h2>Vai dritto a un argomento</h2></div><button className="text-link" onClick={()=>S('Argomenti')}>Tutti gli argomenti <ArrowRight size={15}/></button></div><div className="quick-topic-grid">{categories.slice(1).map(({id,name,icon:Icon},i)=><m.button key={id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.18,delay:.1+i*.04}} whileTap={{scale:.98}} onClick={()=>start(id,true)}><Icon size={18}/><span>{name}</span><small>{cards.filter(c=>c.type===id).length} schede</small></m.button>)}</div></m.section><m.section className="home-panel lesson-panel" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22,delay:.13}}><div className="panel-heading"><div><span className="eyebrow">MATERIALE DI RIFERIMENTO</span><h2>Lezioni con la tua insegnante</h2></div><button className="text-link" onClick={()=>openSection('Lezioni')}>Sfoglia <ArrowRight size={15}/></button></div><p>{lessons.length} raccolte di appunti, consultabili quando ti servono.</p><button className="lesson-preview" onClick={()=>openSection('Lezioni')}><BookOpen size={19}/><span>Apri l’archivio lezioni<small>Usa i tuoi appunti come riferimento durante il ripasso.</small></span><ArrowRight size={16}/></button></m.section></div><footer>Il tuo spazio di pratica, disponibile in qualsiasi momento.</footer></>}
   </m.div></AnimatePresence>
  </main>
 </div>
}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user" transition={{duration:.2,ease:'easeOut'}}><LazyMotion features={domAnimation} strict><App/></LazyMotion></MotionConfig>);
