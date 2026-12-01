import { useEffect, useRef, useState } from 'react';
import { Play,Pause,RotateCcw,Rewind,FastForward,Maximize,Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ListeningClip } from '@/lib/listening-content';

const time=(n:number)=>`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;
const unavailableNotice=(isSample:boolean)=>isSample?'Sample unavailable: this fallback file is missing locally. You can still use the transcript and collect words below.':'This clip is unavailable. Check your connection or try another clip.';
export function MediaPlayer({clip,position,onProgress,onEnded,onPersistence}:{clip:ListeningClip;position:number;onProgress:(seconds:number)=>void;onEnded:()=>void;onPersistence:(save:()=>void)=>void}){
 const media=useRef<HTMLMediaElement|null>(null);const last=useRef(0);const restored=useRef(false);
 const [playing,setPlaying]=useState(false);const [current,setCurrent]=useState(position);const [duration,setDuration]=useState(clip.duration_seconds);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [rate,setRate]=useState('1');const [volume,setVolume]=useState(1);
 const persist=()=>{if(media.current)onProgress(media.current.currentTime);};
 const persistRef=useRef(persist);persistRef.current=persist;
 // eslint-disable-next-line react-hooks/exhaustive-deps -- Register persistRef once on mount so visibility/unmount saves latest position via ref without re-subscribing listeners.
 useEffect(()=>{onPersistence(()=>persistRef.current());const m=media.current;const visibility=()=>{if(document.hidden)m?.pause();};document.addEventListener('visibilitychange',visibility);return()=>{persistRef.current();document.removeEventListener('visibilitychange',visibility);m?.pause();};},[]);
 const toggle=async()=>{const m=media.current;if(!m)return;if(!m.paused){m.pause();return;}if(m.error){setPlaying(false);setLoading(false);setError(unavailableNotice(clip.is_sample));return;}try{await m.play();setError('');}catch{setPlaying(false);setLoading(false);setError(clip.is_sample?unavailableNotice(true):'Playback could not start. Try again or check your connection.');}};
 const seek=(value:number)=>{const m=media.current;if(!m)return;m.currentTime=Math.max(0,Math.min(duration,value));setCurrent(m.currentTime);persist();};
 const events={onLoadedMetadata:()=>{const m=media.current;if(!m)return;const total=Number.isFinite(m.duration)?m.duration:clip.duration_seconds;setDuration(total);if(!restored.current){m.currentTime=Math.min(position,total);restored.current=true;}setLoading(false);},onCanPlay:()=>setLoading(false),onWaiting:()=>setLoading(true),onPlaying:()=>{setPlaying(true);setLoading(false);},onPause:()=>{setPlaying(false);persist();},onTimeUpdate:()=>{const m=media.current;if(!m)return;setCurrent(m.currentTime);if(Date.now()-last.current>4000){last.current=Date.now();persist();}},onEnded:()=>{setPlaying(false);onEnded();},onError:()=>{setLoading(false);setPlaying(false);setError(unavailableNotice(clip.is_sample));}};
 return <div className="mt-5 overflow-hidden rounded-lg border bg-surface">
  {clip.media_type==='video'?<video ref={node=>{media.current=node;}} src={clip.media_url} poster={clip.thumbnail_url??undefined} preload="metadata" playsInline className="aspect-video w-full object-contain" {...events}/>:<><img src={clip.thumbnail_url??undefined} alt="Listening practice" width={1280} height={720} className="aspect-[3/1] w-full object-cover"/><audio ref={node=>{media.current=node;}} src={clip.media_url} preload="metadata" {...events}/></>}
  <div className="p-4"><input aria-label="Playback progress" type="range" className="min-h-11 w-full accent-primary" min={0} max={duration} step={0.1} value={current} onChange={e=>seek(+e.target.value)}/>
   <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-1">
    <Button size="icon" title={playing?'Pause clip':'Play clip'} aria-label={playing?'Pause clip':'Play clip'} onClick={()=>void toggle()}>{playing?<Pause/>:<Play/>}</Button>
    <Button size="icon" variant="ghost" title="Replay clip" aria-label="Replay clip" onClick={()=>{seek(0);void media.current?.play().catch(()=>setError('Playback could not start.'));}}><RotateCcw/></Button>
    <Button size="icon" variant="ghost" title="Back 10 seconds" aria-label="Back 10 seconds" onClick={()=>seek(current-10)}><Rewind/></Button>
    <Button size="icon" variant="ghost" title="Forward 10 seconds" aria-label="Forward 10 seconds" onClick={()=>seek(current+10)}><FastForward/></Button>
   </div><span className="font-mono text-xs text-muted-foreground">{time(current)} / {time(duration)}</span></div>
   <div className="mt-3 flex flex-wrap items-center gap-4"><label className="flex items-center gap-2 text-sm">Speed<select aria-label="Playback speed" className="field w-24" value={rate} onChange={e=>{setRate(e.target.value);if(media.current)media.current.playbackRate=+e.target.value;}}>{['0.75','1','1.25','1.5','2'].map(r=><option key={r} value={r}>{r}×</option>)}</select></label>
    <label className="flex min-w-0 items-center gap-2"><Volume2 className="size-4"/><input aria-label="Volume" type="range" className="min-h-11 w-24 accent-primary" min={0} max={1} step={0.05} value={volume} onChange={e=>{setVolume(+e.target.value);if(media.current)media.current.volume=+e.target.value;}}/></label>
    {clip.media_type==='video'&&<Button size="icon" variant="ghost" title="Full-screen video" aria-label="Full-screen video" onClick={()=>{const m=media.current;if(m?.requestFullscreen)void m.requestFullscreen().catch(()=>setError('Full-screen is unavailable in this browser.'));else setError('Full-screen is unavailable in this browser.');}}><Maximize/></Button>}
    {loading&&!error&&<span role="status" className="text-xs text-muted-foreground">Loading media…</span>}
   </div>{error&&<div role="alert" className="mt-3 text-sm text-destructive">{error}<Button variant="outline" className="ml-2" onClick={()=>{setError('');setLoading(true);media.current?.load();}}>Retry media</Button></div>}
  </div>
 </div>;
}