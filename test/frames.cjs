const fs=require('node:fs')
module.exports=async p=>{
 await p.waitForSelector('.task')
 await p.waitForTimeout(2000)
 const stats=await p.evaluate(async()=>{
   const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const start=performance.now(),dt=[]
   let last=start
   while(last-start<3600){
     await new Promise(r=>requestAnimationFrame(r))
     const now=performance.now()
     dt.push(now-last);last=now
   }
   return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2',width:canvas.width,height:canvas.height,frames:dt.length,durationMs:Math.round(last-start),fps:+(1000*dt.length/(last-start)).toFixed(1),p95ms:+dt.sort((a,b)=>a-b)[Math.floor(dt.length*.95)].toFixed(1)}
 })
 const data={browser:p.context().browser().version(),mode:'Chrome headless, single 1920 x 1080 tab, default overview',...stats}
 fs.writeFileSync('qa/frames.json',JSON.stringify(data,null,2)+'\n')
 console.log(JSON.stringify(data))
}