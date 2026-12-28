"use client";

import { useEffect, useState } from "react";

const cache = new Map();

export function useDrivingRoute(origin,destination,enabled=true) {
  const from=origin?.join(",");
  const to=destination?.join(",");
  const url = enabled && from && to && from !== to
    ? "/api/driving-route?" + new URLSearchParams({from,to}) : null;
  const [view,setView]=useState(null);
  useEffect(()=>{
    if (!url) return;
    const controller=new AbortController();
    const cached=cache.get(url);
    if (cached && cached.until>Date.now()) return;
    fetch(url,{signal:controller.signal}).then(async response=>{
      const route=response.ok ? await response.json() : null;
      if (controller.signal.aborted) return;
      if (cache.size>=128) cache.delete(cache.keys().next().value);
      cache.set(url,{route,until:Date.now()+(route ? 3600000 : 60000)});
      setView({url,route});
    }).catch(()=>{
      if (!controller.signal.aborted) setView({url,route:null});
    });
    return ()=>controller.abort();
  },[url]);
  if (!url) return {pending:false,route:null};
  const cached=cache.get(url);
  const match=view?.url===url ? view : cached?.until>Date.now() ? cached : null;
  return {pending:!match,route:match?.route ?? null};
}
