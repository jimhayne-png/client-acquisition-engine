"use client";
import {useState} from "react";
export function FeedbackCopy({text}:{text:string}){
 const [status,setStatus]=useState("");
 return <div><textarea aria-label="Your submitted feedback" readOnly value={text}/><button type="button" onClick={async()=>{
  try {await navigator.clipboard.writeText(text);setStatus("Feedback copied.");}
  catch {setStatus("Select and copy the text above.");}
 }}>Copy my feedback</button><span role="status"> {status}</span></div>;
}
