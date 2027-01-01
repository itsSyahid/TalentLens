import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,MotionConfig} from 'framer-motion'
import {Moon,Sun,ArrowUpRight,Menu,X,LogOut,LayoutDashboard,ClipboardList,Users,ScanEye,CalendarDays,FileText,UsersRound,Settings,Network,GraduationCap,Megaphone,Search} from 'lucide-react'
import {request,Input,values,go,msg,type Data,type Dict,type Run} from './base'
import {Landing,About} from './landing'
import {Portal,Dashboard} from './workspace'
import {Organization,PublicPage,Apply} from './campaign'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import './talent.css'
const params=new URLSearchParams(location.search)
const route=()=>location.hash.slice(1).replaceAll("%20"," ")|| (params.has('reset')?'reset':'home')
const pages=['Overview','Recruitment','Applicants','Talent Intelligence','Interviews','Reports','Team','Settings','Divisions','Member Onboarding','Announcements']
const icons=[LayoutDashboard,ClipboardList,Users,ScanEye,CalendarDays,FileText,UsersRound,Settings,Network,GraduationCap,Megaphone]
function useDesk(){
const [data,set]=useState<Data>(),[busy,wait]=useState(false),[error,fail]=useState('')
const refresh=()=>request('/desk').then(set)
useEffect(()=>{refresh().catch(e=>fail(e.message))},[])
const run:Run=async(action,body={},next,notice='Saved')=>{
if(busy)return
wait(true);fail('')
try{const res=await request(action.startsWith('/')?action:'/desk/'+action,body)
if(action!=='download')await refresh()
if(typeof next==='function')next(res);else if(next)go(next)
if(notice)msg(notice)
}catch(e){fail((e as Error).message)}finally{wait(false)}}
return {data,run,busy,error,fail}}
function Auth({page,run}:{page:string;run:Run}){
const label=({login:'Sign In',register:'Create account',forgot:'Send reset link',reset:'Set new password'} as Dict)[page]
return <form className="narrow auth" onSubmit={e=>{e.preventDefault();const body=values(e.currentTarget)
if(page==='reset')body.token=params.get('reset')
run('/auth/'+page,body,page==='forgot'||page==='reset'?'login':'desk',page==='forgot'?'Check your email if the account exists.':'')}}>
<div className="kicker">TalentLens / Account</div><h2>{label}</h2>
{page==='register'&&<Input k="name" label="Name" required/>}<Input k="email" type="email" value={params.get('email')} required/>
{page!=='forgot'&&<Input k="password" type="password" label="Password · at least 10 characters" required/>}
<button className="cta">{label}<ArrowUpRight/></button>
<div className="actions">{page!=='login'&&<a href="#login">Sign In</a>}{page!=='register'&&<a href="#register">Create account</a>}{page==='login'&&<a href="#forgot">Forgot password?</a>}</div></form>}
function App(){
const {data,run,busy,error,fail}=useDesk(),[path,set]=useState(route),[menu,toggle]=useState(false),[term,search]=useState(''),[toast,say]=useState(''),[dark,theme]=useState(localStorage.theme==='night')
const dialog=useRef<HTMLDialogElement>(null)
const palette=()=>{search('');dialog.current?.showModal()}
useEffect(()=>{let timer:number
function handle(e:Event){say((e as CustomEvent).detail);clearTimeout(timer);timer=window.setTimeout(()=>say(''),3600)}
function key(e:KeyboardEvent){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette()}if(e.key==='Escape')toggle(false)}
function move(){set(route());toggle(false);fail('');dialog.current?.close();window.scrollTo(0,0)}
window.addEventListener('messageTL',handle);window.addEventListener('hashchange',move);window.addEventListener('keydown',key)
return ()=>{window.removeEventListener('hashchange',move);window.removeEventListener('keydown',key);window.removeEventListener('messageTL',handle)}},[])
useEffect(()=>{document.documentElement.classList.toggle('night',dark);localStorage.theme=dark?'night':'day'},[dark])
const [raw,arg]=path.split('/'),u=data?.user,spaces=data?.spaces.filter(x=>x.role)||[],s=spaces.find(x=>x.id===Number(localStorage.space))||spaces[0]
const page=raw==='desk'?(s?'Overview':'welcome'):raw
const to=(x:string)=>{toggle(false);dialog.current?.close();go(x)}
useEffect(()=>{if(raw==='apply'&&!u)sessionStorage.app=path
if(u?.verified&&['desk','home'].includes(raw)&&sessionStorage.app){go(sessionStorage.app);sessionStorage.removeItem('app')}},[raw,u?.verified])
const landing=page==='home'&&!u
const side=!!u?.verified&&!!s&&![ 'job','apply','about','home','welcome','new','portal','admin'].includes(page)
const choices=s?.role==='Member'?['Overview']:pages.slice(0,s?.kind==='Company'?8:11)
const nav=choices.map((x,i)=>{const Icon=icons[i];return <button key={x} className={page===x?'current':''} onClick={()=>to(x)}><Icon/>{x}</button>})
const scroll=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'})
function body(){
if(!data)return error?<button onClick={()=>location.reload()}>Retry</button>:<div className="loading animate-pulse">Opening TalentLens…</div>
if(page==='about')return <About/>
const j=data.jobs.find(x=>x.slug===arg),org=data.spaces.find(x=>x.id===j?.space_id)
if(page==='job')return j&&org?<PublicPage j={j} s={org}/>:<p>Campaign unavailable.</p>
if(!u){
if(page==='demo')return <div className="narrow"><div className="kicker">Live demo / Synthetic data</div><h2>Choose your workspace.</h2><p>Explore a private simulation. Use fictional information only. Sign out to start a new scenario.</p>{['Company','Student Organization'].map((kind,i)=><button className="line" key={kind} onClick={()=>{localStorage.removeItem('space');sessionStorage.removeItem('app');run('/auth/demo',{kind},'desk','Demo started')}}>{i?'Organization · New member intake':'Corporate · Software Developer Intern'}<ArrowUpRight/></button>)}</div>
if(landing)return <Landing start={()=>to('register')} demo={()=>to('demo')}/>
return <Auth page={['register','forgot','reset'].includes(page)?page:'login'} run={run}/>}
if(!u.verified)return <div className="narrow"><h2>Check your inbox.</h2><p>Open your verification link for {u.email}. If you have already confirmed it, refresh this page.</p><button className="cta" onClick={()=>run('verify',{},undefined,'Verification sent')}>Resend link</button><button onClick={()=>location.reload()}>Refresh</button></div>
if(page==='apply')return j&&org?<Apply j={j} s={org} user={u} run={run} e={data.entries.find(e=>e.mine&&e.campaign_id===j.id)}/>:<p>Campaign unavailable.</p>
if(page==='portal')return <Portal data={data} run={run}/>
if(page==='admin'&&data.admin){const a=data.admin;return <><h2>Platform</h2>Database connected · {a.queue} queued jobs · AI {data.ai?'configured':'off'}<button onClick={()=>run('admin',{type:'pause',value:!a.paused})}>{a.paused?'Resume':'Pause'} registrations</button>{a.users.map((x:Dict)=><div key={x.id} className="line">{x.email}{x.id!==u.id&&<button onClick={()=>run('admin',{id:x.id,value:!x.blocked})}>{x.blocked?'Enable':'Suspend'}</button>}</div>)}<h3>Reports</h3>{a.tickets.map((x:Dict)=><div key={x.id}>User #{x.user_id} · {x.message}{!x.resolved&&<button onClick={()=>run('admin',{id:x.id,type:'resolve'})}>Resolve</button>}</div>)}</>}
if(page==='new')return <Organization run={run}/>
if(!s||page==='welcome')return <div className="narrow"><h2>Welcome, {u.name}.</h2><button className="cta" onClick={()=>to('new')}>Create workspace</button><button onClick={()=>to('portal')}>Explore opportunities ↗</button></div>
if(page==='home')return <button onClick={()=>to('desk')}>Return to workspace ↗</button>
return <Dashboard data={data} s={s} run={run} page={page} id={Number(arg)}/>}
return <MotionConfig reducedMotion="user"><header><button className="word" onClick={()=>to(u?'desk':'home')}><img src="/ui/lens.svg" alt=""/>TalentLens</button>
{landing&&<nav className={menu?'open':''}>{['Product','Solutions','How It Works','Privacy'].map((x,i)=><button key={x} onClick={()=>{toggle(false);scroll(['product','solutions','process','privacy'][i])}}>{x}</button>)}<button className="hamb" onClick={()=>to('login')}>Sign In</button></nav>}
<div className="actions">{!!s&&<button aria-label="Commands" className="wide" onClick={palette}><Search/>Ctrl K</button>}
<button aria-label="Theme" onClick={()=>theme(!dark)}>{dark?<Sun/>:<Moon/>}</button>
{u?<><button onClick={()=>to('desk')} className="wide">Workspace</button><button onClick={()=>to('portal')}>Portal</button><button aria-label="Sign out" onClick={()=>run('/auth/logout',{},()=>{sessionStorage.removeItem('app');location.replace('/')},'')}><LogOut/></button></>:<><button className="wide" onClick={()=>to('login')}>Sign In</button><button className="cta" onClick={()=>to('register')}>Get Started <ArrowUpRight/></button></>}
{(side||landing)&&<button aria-label="Menu" className="hamb" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>}</div></header>
{u?.demo&&<div className="notice">Live demo · Synthetic data only · Sign out to switch scenarios</div>}
<div className={side?'shell':''}>{side&&<aside className={menu?'open':''}><select aria-label="Workspace" value={s.id} onChange={e=>{localStorage.space=e.target.value;location.hash='Overview';location.reload()}}>{spaces.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>{nav}<button onClick={()=>to('new')}>+ Workspace</button></aside>}
<motion.main key={path} className={landing?'landing':'inside'} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:.22}}>{body()}</motion.main></div>
<footer><b>TalentLens — Beyond the CV.</b><button onClick={()=>to('about')}>About</button>{!u&&<button onClick={()=>to('login')}>Sign In</button>}{data?.admin&&<button onClick={()=>to('admin')}>Platform admin</button>}<a href="https://github.com/itsSyahid">Designed and developed by Syahid Abdurrahman ↗</a></footer>
<dialog ref={dialog}><button onClick={()=>dialog.current?.close()}><X/>Close</button><input placeholder="Find a page" value={term} onChange={e=>search(e.target.value)}/>{s&&nav.filter((_,i)=>choices[i].toLowerCase().includes(term.toLowerCase()))}<button onClick={()=>to(u?'portal':'login')}>{u?'Portal':'Sign In'}</button></dialog>
{(busy||toast||error)&&<div className="toast" role="status">{busy?'Working…':error||toast}{error&&<button aria-label="Dismiss" onClick={()=>fail('')}><X/></button>}</div>}</MotionConfig>}
createRoot(document.getElementById('root')!).render(<App/>)