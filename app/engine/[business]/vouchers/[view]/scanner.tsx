"use client";

import { useEffect, useRef, useState } from "react";

export default function Scanner({lookup}:{lookup:string}) {
 const video=useRef<HTMLVideoElement>(null);
 const stop=useRef<(() => void)|undefined>(undefined);
 const active=useRef(false);
 const [running,setRunning]=useState(false);
 const [error,setError]=useState("");
 useEffect(()=>()=>{active.current=false;stop.current?.();},[]);

 async function scan(){
  if(active.current||!video.current)return;
  active.current=true;
  setRunning(true);
  setError("");
  try{
   const {BrowserQRCodeReader}=await import("@zxing/browser");
   if(!active.current||!video.current)return;
   const reader=new BrowserQRCodeReader();
   const controls=await reader.decodeFromConstraints({video:{facingMode:{ideal:"environment"}}},video.current,(result,_,controls)=>{
    if(!active.current||!result)return;
    const code=result.getText().trim().toLowerCase();
    if(!/^[a-f0-9]{24}$/.test(code))return;
    active.current=false;
    controls.stop();
    location.assign(lookup+"?code="+code);
   });
   if(!active.current)controls.stop();
   else stop.current=()=>controls.stop();
  }catch{
   active.current=false;
   setRunning(false);
   setError("Camera unavailable. Enter the voucher code below.");
  }
 }
 return <>
  <button type="button" disabled={running} onClick={scan}>Start camera</button>
  {running&&<button type="button" onClick={()=>{active.current=false;stop.current?.();setRunning(false);}}>Stop camera</button>}
  <video ref={video} hidden={!running} muted playsInline style={{width:"100%",maxWidth:420}}/>
  {error&&<p role="alert">{error}</p>}
 </>;
}
