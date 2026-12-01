import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { BookOpen, Map, Play, RotateCcw, Star, Trophy, ArrowLeft, Volume2, Users, Settings, CalendarDays, Sparkles, VolumeX, Heart, CheckCircle2 } from 'lucide-react'
import './App.css'
import { playGameSound, type SoundKind } from './gameAudio'
import pandaArt from './assets/panda.webp'
import elephantArt from './assets/elephant.webp'
import owlArt from './assets/owl.webp'
import foxArt from './assets/fox.webp'
import rabbitArt from './assets/rabbit.webp'
import catArt from './assets/cat.webp'
import peacockArt from './assets/peacock.webp'
import parrotArt from './assets/parrot.webp'
import cowArt from './assets/cow.webp'
import horseArt from './assets/horse.webp'
import dogArt from './assets/dog.webp'
import turtleArt from './assets/turtle.webp'
import fishArt from './assets/fish.webp'
import chickenArt from './assets/chicken.webp'
import eagleArt from './assets/eagle.webp'
import hawkArt from './assets/hawk.webp'
import seagullArt from './assets/seagull.webp'
import dolphinArt from './assets/dolphin.webp'
import whaleArt from './assets/whale.webp'
import owl_mmArt from './assets/owl-mm.webp'

import { allProverbs, questionsForLevel, levelCount, bankForLanguage, reviewQuestions, dailyQuestions, exampleForProverb, type GameLanguage } from './levelData'
const worlds = ['စကားပုံရွာ','ပညာတောအုပ်','ဉာဏ်ပညာတောင်','ရတနာကျွန်း','စာပေတိုက်','English Village','နှစ်ဘာသာတံတား','အချိန်မျှော်စင်','ပညာပြိုင်ကွင်း','စကားပုံနန်းတော်']
type Screen = 'home'|'map'|'game'|'complete'|'library'|'characters'|'daily'|'settings'|'review'
// 100 deterministic visual combinations; no image downloads or random render changes.
const sceneNames = ['ရွှေရောင်မနက်ခင်း','ဝါးတောလမ်း','ကြာကန်ဥယျာဉ်','လရောင်တောင်','ပတ္တမြားဂူ','မိုးတိမ်ရွာ','ပင်လယ်ကျွန်း','ကြယ်စင်ည','ပန်းတောင်ကြား','ရှေးဟောင်းနန်းတော်']
const sceneSymbols = ['☀️','🎋','🪷','🌙','💎','🌦️','🏝️','✨','🌺','🏯']
const sceneAccents = ['#dba541','#23846b','#9a638f','#5d77bc','#a66a55','#468e9b','#388d91','#8870b4','#b56c7d','#b18343']
function sceneForLevel(level: number) {
 const theme = (level - 1) % 10
 const chapter = Math.floor((level - 1) / 10)
 const hue = (theme * 31 + chapter * 19) % 360
 return {
  title: sceneNames[theme], symbol: sceneSymbols[theme], chapter: chapter + 1,
  style: {'--scene-hue': String(hue), '--scene-accent': sceneAccents[theme], '--scene-tilt': `${(chapter % 5 - 2) * 3}deg`} as CSSProperties,
 }
}

function readProgress(language: GameLanguage){
 try {
  const saved = localStorage.getItem(`proverb-progress-v3-${language}`)
  const legacy = localStorage.getItem('proverb-progress-v1')
  const v = JSON.parse(saved || (language === 'both' ? legacy : null) || '{}')
  return {level:Math.max(1,Number(v.level)||1),coins:Number(v.coins)||0}
 } catch {return {level:1,coins:0}}
}
const clueArtwork: Record<string, string> = {
  '🕳️': '/proverb-clues/well.svg',
  '🐸': '/proverb-clues/frog.svg',
  '🌧️': '/proverb-clues/rain.svg',
  '🪣': '/proverb-clues/bucket.svg',
  '🐜': '/proverb-clues/ant.svg',
  '🔎': '/proverb-clues/magnify.svg',
  '🔥': '/proverb-clues/fire.svg',
  '💨': '/proverb-clues/wind.svg',
  '💧': '/proverb-clues/water.svg',
  '🐟': '/proverb-clues/fish.svg',
  '🍽️': '/proverb-clues/plate.svg',
  '🏖️': '/proverb-clues/sand.svg',
}

export default function App(){
 const [screen,setScreen]=useState<Screen>('home')
 const [level,setLevel]=useState(1)
 const [language,setLanguage]=useState<GameLanguage>(()=>{const saved=localStorage.getItem('proverb-language');return saved==='my'||saved==='en'||saved==='both'?saved:'both'})
 const [progress,setProgress]=useState(()=>readProgress(language))
 const [reviewMode,setReviewMode]=useState(false)
 const [dailyMode,setDailyMode]=useState(false)
 const [dailyResults,setDailyResults]=useState<Record<string,number>>(()=>{try{return JSON.parse(localStorage.getItem('proverb-daily-v1')||'{}') as Record<string,number>}catch{return {}}})
 const today = new Date().toLocaleDateString('en-CA')
 const [missed,setMissed]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('proverb-missed-v1')||'[]') as string[]}catch{return []}})
 const [reviewSet,setReviewSet]=useState<string[]>([])
 const questions = dailyMode ? dailyQuestions(language,today) : reviewMode ? reviewQuestions(reviewSet,language) : questionsForLevel(level,language)
 const maxLevels = levelCount(language)
 const [search,setSearch]=useState('')
 const [libraryFilter,setLibraryFilter]=useState<'all'|'seen'|'missed'>('all')
 const [hintUsed,setHintUsed]=useState(false)
 const [seen,setSeen]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('proverb-seen-v2')||'[]') as string[]}catch{return []}})
 const scene = sceneForLevel(level)
 useEffect(()=>{localStorage.setItem('proverb-language',language)},[language])
 const [index,setIndex]=useState(0)
 const [picked,setPicked]=useState<number|null>(null)
 const [correct,setCorrect]=useState(0)
 const [character,setCharacter]=useState(()=>localStorage.getItem('proverb-character')||'panda')
 const [sound,setSound]=useState(()=>localStorage.getItem('proverb-sound')!=='off')
 const [feedbackMessage,setFeedbackMessage]=useState('')
 const [celebrating,setCelebrating]=useState(false)
 const [earned,setEarned]=useState(0)
 const playSound = useCallback(
  (kind: SoundKind) => {
    if (sound) {
      playGameSound(kind)
    }
  },
  [sound]
)
 useEffect(()=>{localStorage.setItem('proverb-sound',sound?'on':'off')},[sound])
 const praise=['အရမ်းတော်ပါတယ်!','ကောင်းလိုက်တာ! ဆက်ကြိုးစားပါ!','အဖြေမှန်ကို ရှာတွေ့ပြီ!','အံ့ဩစရာပဲ!','သိပ်ကောင်းတဲ့ အဖြေပါ!']
 const encouragement=['မပူပါနဲ့၊ သင်ယူနေတုန်းပါပဲ။','ကြိုးစားမှုတိုင်းက တိုးတက်မှုပါ။','နောက်တစ်ခါ ပိုကောင်းလာမှာပါ!','အမှားကနေ သင်ယူကြမယ်နော်။','အားမလျှော့နဲ့၊ ဆက်ကြိုးစားကြည့်ပါ!']
 useEffect(()=>{localStorage.setItem(`proverb-progress-v3-${language}`,JSON.stringify(progress))},[progress,language])
 const changeLanguage=(value:GameLanguage)=>{if(value===language)return;setProgress(readProgress(value));setLanguage(value);setLevel(1);setIndex(0);setPicked(null);setReviewMode(false);setDailyMode(false);setScreen('home')}
 const start=(n:number)=>{if(n<1||n>maxLevels)return;setDailyMode(false);setReviewMode(false);setHintUsed(false);setLevel(n);setIndex(0);setPicked(null);setCorrect(0);setCelebrating(false);setFeedbackMessage('');setEarned(0);setScreen('game')}
 const startReview=()=>{if(!reviewQuestions(missed,language).length)return;setDailyMode(false);setReviewSet(reviewQuestions(missed,language).map(q=>q.proverb));setReviewMode(true);setIndex(0);setPicked(null);setCorrect(0);setHintUsed(false);setFeedbackMessage('');setCelebrating(false);setScreen('game')}
 const startDaily=()=>{setDailyMode(true);setReviewMode(false);setIndex(0);setPicked(null);setCorrect(0);setHintUsed(false);setFeedbackMessage('');setCelebrating(false);setScreen('game')}
 const answer=(n:number)=>{
  if(picked!==null)return
  const isRight=n===questions[index].correct
  setPicked(n)
  const proverb = questions[index].proverb
  setSeen(old=>{const updated=old.includes(proverb)?old:[...old,proverb];localStorage.setItem('proverb-seen-v2',JSON.stringify(updated));return updated})
  if(!isRight){setMissed(old=>{const updated=old.includes(proverb)?old:[...old,proverb];localStorage.setItem('proverb-missed-v1',JSON.stringify(updated));return updated})}
  else if(reviewMode){setMissed(old=>{const updated=old.filter(v=>v!==proverb);localStorage.setItem('proverb-missed-v1',JSON.stringify(updated));return updated})}
  setFeedbackMessage((isRight?praise:encouragement)[(index+level)%5])
  setCelebrating(isRight)
  if(isRight)setCorrect(v=>v+1)
  playSound(isRight?'correct':'wrong')
 }
 const next=()=>{
  setCelebrating(false)
  if(index<questions.length-1){setIndex(v=>v+1);setHintUsed(false);setPicked(null);setFeedbackMessage('')}
  else{
   const score=correct
   if(reviewMode){setScreen('review');playSound('victory');return}
   if(dailyMode){const key=`${today}-${language}`;const updated={...dailyResults,[key]:Math.max(dailyResults[key]??0,score)};setDailyResults(updated);localStorage.setItem('proverb-daily-v1',JSON.stringify(updated));setDailyMode(false);setScreen('daily');playSound(score>=4?'victory':'retry');return}
   let reward=0
   if(score>=4){
    // Rewards are earned only on first completion of a level.
    const key=`proverb-rewarded-v3-${language}-${level}`
    if(localStorage.getItem(key)!=='yes'){
      reward=score*10
      localStorage.setItem(key,'yes')
    }
    setProgress(p=>({level:Math.max(p.level,Math.min(maxLevels,level+1)),coins:p.coins+reward}))
   }
   setEarned(reward)
   setScreen('complete')
   playSound(score>=4?'victory':'retry')
  }
 }
 const q=questions[index]
 const characters=[{id:'panda',name:'Panda Explorer',icon:'🐼',art:pandaArt},{id:'elephant',name:'Elephant Buddy',icon:'🐘',art:elephantArt},{id:'owl',name:'Wise Owl',icon:'🦉',art:owlArt},{id:'fox',name:'Forest Friend',icon:'🦊',art:foxArt},{id:'rabbit',name:'Little Scholar',icon:'🐰',art:rabbitArt},{id:'cat',name:'Kitty Scholar',icon:'🐱',art:catArt},{id:'peacock',name:'ဒေါင်း · Peacock',icon:'🦚',art:peacockArt},{id:'parrot',name:'ကြက်တူရွေး · Parrot',icon:'🦜',art:parrotArt},{id:'cow',name:'နွား · Cow',icon:'🐮',art:cowArt},{id:'horse',name:'မြင်း · Horse',icon:'🐴',art:horseArt},{id:'dog',name:'ခွေး · Dog',icon:'🐶',art:dogArt},{id:'turtle',name:'လိပ် · Turtle',icon:'🐢',art:turtleArt},{id:'fish',name:'ငါး · Fish',icon:'🐠',art:fishArt},{id:'chicken',name:'ကြက် · Chicken',icon:'🐔',art:chickenArt},{id:'eagle',name:'လင်းယုန် · Eagle',icon:'🦅',art:eagleArt},{id:'hawk',name:'သိန်းငှက် · Hawk',icon:'🦅',art:hawkArt},{id:'seagull',name:'ဇင်ယော် · Seagull',icon:'🕊️',art:seagullArt},{id:'dolphin',name:'လင်းပိုင် · Dolphin',icon:'🐬',art:dolphinArt},{id:'whale',name:'ဝေလငါး · Whale',icon:'🐳',art:whaleArt},{id:'owl-mm',name:'ဇီးကွက် · Owl',icon:'🦉',art:owl_mmArt}]
 const mascot=characters.find(c=>c.id===character)||characters[0]
 return <main className="app"><header className="top"><button className="brand" onClick={()=>setScreen('home')}>📜 <span>Proverb Adventure<small>စကားပုံကမ္ဘာ</small></span></button><div className="wallet"><span>⭐ Level {progress.level}</span><span>🪙 {progress.coins}</span><button className="settings-button" aria-label="Settings" onClick={()=>setScreen('settings')}><Settings size={19}/></button></div></header>
 {screen==='home'&&<section className="hero"><div className="hero-sky" aria-hidden="true"><div className="hero-sun"/><div className="hero-hills far"/><div className="hero-hills near"/><div className="hero-pagoda"><i/><b/><span/></div><div className="hero-trees">🌳 🌿 🌳</div></div><div className="hero-content"><p className="eyebrow"><Sparkles size={15}/> MODERN FANTASY · MYANMAR CULTURE</p><div className="hero-mascot" aria-label={mascot.name}>{mascot.art?<img src={mascot.art} alt={mascot.name}/>:<span className="mascot-emoji" role="img" aria-label={mascot.name}>{mascot.icon}</span>}</div><h1>စကားပုံကမ္ဘာ</h1><p className="hero-english">PROVERB ADVENTURE</p><p className="hero-subtitle">ကစားရင်း လေ့လာ၊ စကားပုံတွေ ရှာဖွေကြစို့!</p><p className="content-count">📚 {bankForLanguage(language).length} proverbs · {maxLevels} unique levels · No repeated proverbs in the journey</p><button className="primary play-main" onClick={()=>start(Math.min(progress.level,Math.max(1,maxLevels)))}><Play size={21} fill="currentColor"/> Continue Level {Math.min(progress.level,Math.max(1,maxLevels))}</button><div className="language-picker" aria-label="Choose proverb language"><button className={language==='my'?'active':''} onClick={()=>changeLanguage('my')}>မြန်မာ</button><button className={language==='en'?'active':''} onClick={()=>changeLanguage('en')}>English</button><button className={language==='both'?'active':''} onClick={()=>changeLanguage('both')}>Both</button></div><div className="home-actions"><button onClick={()=>setScreen('map')}><Map/> World Map</button><button onClick={()=>setScreen('characters')}><Users/> Characters</button><button onClick={()=>setScreen('library')}><BookOpen/> Library</button><button onClick={startReview} disabled={!reviewQuestions(missed,language).length}><RotateCcw/> Review ({reviewQuestions(missed,language).length})</button><button onClick={()=>setScreen('daily')}><CalendarDays/> Daily Challenge</button></div></div></section>}
 {screen==='map'&&<section className="panel map-panel"><div className="map-heading"><div><p className="map-eyebrow">✦ YOUR LEARNING JOURNEY</p><h2>🗺️ Adventure World Map</h2><p>{language==='my'?'မြန်မာ':language==='en'?'English':'နှစ်ဘာသာ'} · စကားပုံ {bankForLanguage(language).length} ခု · Level {maxLevels} ခု</p></div><div className="map-stat"><strong>{Math.min(progress.level,maxLevels)} / {maxLevels}</strong><small>Current Level</small></div></div><div className="map-journey-progress" aria-label="Journey progress"><span style={{width:`${Math.min(100,Math.max(0,(progress.level-1)/Math.max(1,maxLevels)*100))}%`}}/></div><div className="worlds adventure-worlds">{Array.from({length:Math.ceil(maxLevels/10)},(_,i)=><div key={i} className="world-region adventure-region" style={sceneForLevel(i*10+1).style}><div className="world-region-heading"><span className="world-icon">{['🏡','🌲','⛰️','🏝️','📚','🏰','🌉','🕰️','🏆','👑'][i%10]}</span><div><strong>{worlds[i%worlds.length]}</strong><small>CHAPTER {i+1} · LEVEL {i*10+1}–{Math.min((i+1)*10,maxLevels)}</small></div></div><div className="level-nodes adventure-nodes">{Array.from({length:Math.min(10,maxLevels-i*10)},(_,j)=>i*10+j+1).map(n=>{const sceneNode=sceneForLevel(n);const locked=n>progress.level;return <button key={n} style={sceneNode.style} className={`level-node adventure-node ${n===progress.level?'current':''} ${n<progress.level?'passed':''}`} disabled={locked} onClick={()=>start(n)} aria-label={`Level ${n}: ${sceneNode.title}${locked?' locked':''}`} title={sceneNode.title}><span className="node-art" aria-hidden="true">{locked?'🔒':sceneNode.symbol}</span><span className="node-number">{n<progress.level?'✓ ':''}{n}</span><span className="node-name">{locked?'Locked':sceneNode.title}</span></button>})}</div></div>)}</div><p className="map-next-note">🌱 Level တစ်ခုစီမှာ စကားပုံအသစ် ၅ ခု သင်ယူနိုင်ပါတယ်။ စကားပုံအသစ်တွေ ထပ်ဖြည့်သွားတာနဲ့ Level တွေ တိုးလာပါမယ်။</p><button className="subtle" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> Home</button></section>}
  {screen==='game'&&<section className="panel quiz scene-panel" style={scene.style}><div className="scene-banner" aria-label={`Level ${level}: ${scene.title}`}><span className="scene-symbol" aria-hidden="true">{scene.symbol}</span><div><small>WORLD {scene.chapter} · LEVEL {level}</small><strong>{scene.title}</strong></div><span className="scene-decoration" aria-hidden="true">✦</span></div><div className="quizbar"><button className="iconbutton" aria-label="Back to map" onClick={()=>setScreen(dailyMode?'daily':'map')}><ArrowLeft/></button><span>{dailyMode?'Daily Challenge':reviewMode?'Review':`Level ${level}`} · Question {index+1}/{questions.length}</span><span>⭐ {correct}</span></div><div className="progressbar"><span style={{width:`${(index+1)/questions.length*100}%`}}/></div>{picked===null&&(q.clues?<div className="picture-clues" aria-label="ပုံနှစ်ပုံ စကားပုံခန့်မှန်းရန်"><span>{clueArtwork[q.clues[0]] ? <img src={clueArtwork[q.clues[0]]} alt={`ပထမပုံ: ${q.clues[0]}`} /> : q.clues[0]}</span><b>+</b><span>{clueArtwork[q.clues[1]] ? <img src={clueArtwork[q.clues[1]]} alt={`ဒုတိယပုံ: ${q.clues[1]}`} /> : q.clues[1]}</span></div>:<div className="question-emoji"><span>{q.emoji}</span></div>)}<h2>{q.prompt}</h2><small className="question-kind">{({meaning:'📖 အဓိပ္ပာယ်ရွေးပါ',proverb:'🧩 စကားပုံရွေးပါ',finish:'✍️ နောက်ဆက်တွဲဖြည့်ပါ',begin:'🔍 ရှေ့အစဖြည့်ပါ',picture:'🖼️ ပုံကြည့်ပြီး ခန့်မှန်းပါ'} as const)[q.kind]}</small>{picked===null&&<button className="subtle hint-control" disabled={hintUsed} onClick={()=>setHintUsed(true)}>💡 {hintUsed?'Hint used':'Hint: remove two wrong answers'}</button>}<div className="answers">{q.answers.map((a,i)=><button key={i} disabled={picked!==null||(hintUsed&&i!==q.correct&&i!==((q.correct+1)%q.answers.length))} className={picked===null?'':i===q.correct?'right':i===picked?'wrong':''} onClick={()=>answer(i)}><span>{String.fromCharCode(65+i)}</span>{a}</button>)}</div>{picked!==null&&<div className={`feedback ${picked===q.correct?'feedback-correct':'feedback-wrong'}`} role="status" aria-live="polite">
 <div className="feedback-heading">{picked===q.correct?<CheckCircle2 size={27}/>:<Heart size={27}/>}<strong>{feedbackMessage}</strong></div>
 <p>{picked===q.correct?'🎉 အဖြေမှန်ပါတယ်!':'💛 မမှန်သေးပေမယ့် နောက်မေးခွန်းမှာ ထပ်ကြိုးစားကြမယ်။'}</p>
 <p className="feedback-explanation">{q.explanation}</p><div className="learning-example"><strong>🌱 လက်တွေ့အသုံးပြုပုံ</strong><p>{exampleForProverb(q.proverb,q.explanation.split(" — ").slice(1).join(" — ").replace(/။$/, ""))}</p></div>
 {picked===q.correct&&celebrating&&<div className="answer-sparkles" aria-hidden="true">✦ ⭐ ✨ ✦ ⭐</div>}<button className="primary" onClick={next}>{index===questions.length-1?'ရလဒ်ကြည့်မယ်':'နောက်မေးခွန်း →'}</button></div>}</section>}
 {screen==='complete'&&<section style={scene.style} className={`panel finish scene-panel ${correct>=4?'finish-win':'finish-retry'}`}><div className="victory-particles" aria-hidden="true">{correct>=4&&Array.from({length:18},(_,i)=><span key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${(i%7)*.14}s`}}>{i%2?'✦':'★'}</span>)}</div>{mascot.art?<img className="finish-mascot" src={mascot.art} alt={mascot.name}/>:<span className="finish-emoji" role="img" aria-label={mascot.name}>{mascot.icon}</span>}<Trophy size={54} color="#dfaa42"/><h1>{correct>=4?'Level Complete!':'ထပ်ကြိုးစားကြည့်ပါ'}</h1><div className="stars">{Array.from({length:3},(_,i)=><Star key={i} fill={i<(correct===5?3:correct===4?2:correct>=1?1:0)?'#f0bd4f':'transparent'} color="#d8a13d" size={40}/>)}</div><p>အဖြေမှန် {correct} / {questions.length}</p><p className="finish-message">{correct>=4?'🎊 ဂုဏ်ယူပါတယ်! သင်ယူမှုခရီးမှာ နောက်တစ်ဆင့်တက်နိုင်ပါပြီ။':'💛 အားမလျှော့ပါနဲ့။ သင်ယူပြီး ထပ်ကြိုးစားကြမယ်နော်။'}</p><p>{correct>=4?earned>0?`🪙 +${earned} Coins ရရှိပါတယ်`:'ဒီ Level ရဲ့ ဆုကို ရရှိပြီးသားပါ။':'အဖြေ ၄ ခုမှန်ရင် နောက် Level ဖွင့်နိုင်ပါတယ်။'}</p><div className="actions"><button onClick={()=>start(level)}><RotateCcw/> Replay</button><button className="primary" onClick={()=>correct>=4&&level<maxLevels?start(level+1):setScreen('map')}>{correct>=4?(level>=maxLevels?'World Map':'Next Level →'):'World Map'}</button></div></section>}
 {screen==='review'&&<section className="panel review-summary"><Trophy size={52}/><h2>ပြန်လေ့ကျင့်ပြီးပါပြီ!</h2><p>အဖြေမှန် {correct} / {questions.length}</p><p>မမှန်ခဲ့တဲ့ စကားပုံတွေကို Library ထဲက Review စာရင်းမှာ ပြန်ကြည့်နိုင်ပါတယ်။</p><div className="actions"><button className="primary" onClick={startReview} disabled={!reviewQuestions(missed,language).length}><RotateCcw/> Review Again</button><button onClick={()=>{setReviewMode(false);setDailyMode(false);setScreen('home')}}>Home</button></div></section>}
 {screen==='characters'&&<section className="panel"><div className="section-heading"><h2>🌟 ဇာတ်ကောင်ရွေးချယ်ပါ</h2><p>သင်နှစ်သက်တဲ့ Adventure Friend ကို ရွေးပါ။</p></div><div className="character-grid">{characters.map(c=><button key={c.id} className={`character-card ${character===c.id?'selected':''}`} onClick={()=>{setCharacter(c.id);localStorage.setItem('proverb-character',c.id)}}><span className="character-art">{c.art?<img src={c.art} alt="" loading="lazy"/>:<span className="animal-emoji" role="img" aria-label={c.name}>{c.icon}</span>}</span><strong>{c.name}</strong><small>{character===c.id?'✓ Selected':'Choose character'}</small></button>)}</div><button className="subtle" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> Home</button></section>}
 {screen==='daily'&&<section className="panel daily-panel"><CalendarDays size={52}/><h2>နေ့စဉ် စကားပုံစိန်ခေါ်မှု</h2><p>ဒီနေ့အတွက် စကားပုံ ၅ ခုကို ဖြေကြည့်ပါ။</p><button className="primary" onClick={startDaily}><Play size={18}/> Start Today’s Challenge</button><button className="subtle" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> Home</button><small>နေ့စဉ် မေးခွန်း ၅ ခုကို ရက်စွဲအလိုက် ရွေးပေးပါတယ်။ Level Progress နဲ့ Coins မပြောင်းပါ။</small>{dailyResults[`${today}-${language}`]!==undefined&&<p className="daily-score">🏅 Today’s best: {dailyResults[`${today}-${language}`]} / 5</p>}</section>}
 {screen==='settings'&&<section className="panel"><h2><Settings/> Settings</h2><p>Game preferences</p><button className="subtle" onClick={()=>{setSound(v=>!v);if(!sound)playGameSound('correct')}}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>} Sound: {sound?'On':'Off'}</button><p className="settings-note">မှန်၊ မှား၊ Level အောင်မြင်မှုတို့အတွက် အသံများ ပါဝင်ပါပြီ။ အသံကို ပိတ်နိုင်ပါတယ်။</p><button className="subtle" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> Home</button></section>}
 {screen==='library'&&<section className="panel"><h2><BookOpen/> Proverb Library</h2><p>လက်ရှိ စုစည်းထားသော စကားပုံ {allProverbs.length} ခု · လေ့လာပြီး {seen.length} ခု · {language==='both'?'ဘာသာနှစ်မျိုး':language==='en'?'English':'မြန်မာ'}</p><div className="language-picker"><button className={language==='my'?'active':''} onClick={()=>changeLanguage('my')}>မြန်မာ</button><button className={language==='en'?'active':''} onClick={()=>changeLanguage('en')}>English</button><button className={language==='both'?'active':''} onClick={()=>changeLanguage('both')}>Both</button></div><div className="library-filters"><button className={libraryFilter==='all'?'active':''} onClick={()=>setLibraryFilter('all')}>All</button><button className={libraryFilter==='seen'?'active':''} onClick={()=>setLibraryFilter('seen')}>✓ Learned</button><button className={libraryFilter==='missed'?'active':''} onClick={()=>setLibraryFilter('missed')}>↻ Review ({missed.length})</button></div><input className="library-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search proverbs / စကားပုံရှာရန်" aria-label="Search proverbs"/><div className="library">{bankForLanguage(language).filter(entry=>(libraryFilter==='all'||(libraryFilter==='seen'?seen.includes(entry.proverb):missed.includes(entry.proverb)))&&(entry.proverb+' '+entry.meaning).toLocaleLowerCase().includes(search.toLocaleLowerCase())).map((entry,i)=><article key={i}><span>{entry.emoji}</span><strong>{entry.proverb}</strong>{seen.includes(entry.proverb)&&<small> ✓ Seen</small>}{missed.includes(entry.proverb)&&<small> ↻ Practice</small>}<p>{entry.meaning}</p><p className="library-example">🌱 {exampleForProverb(entry.proverb,entry.meaning)}</p></article>)}</div><button className="subtle" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> Home</button></section>}
 <footer><span>🌿 Learn through play</span><span><Volume2 size={14}/> Gentle game sounds</span></footer></main>
}
