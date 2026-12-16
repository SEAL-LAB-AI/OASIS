const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
 const errors=[]
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected external request')})
 await page.context().setOffline(true)
 page.on('pageerror',err=>{console.log(err.message,err.stack?.slice(0,390));errors.push(err.message)})
 page.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log(msg.text().slice(0,300))})
 const snap=async(name,delay=1250)=>{await page.waitForTimeout(delay);await page.screenshot({path:'qa/'+name+'.png',timeout:18000})}
 fs.mkdirSync('qa',{recursive:true})
 await page.goto(pathToFileURL(path.resolve('release/绿洲·溪谷村.html')).href)
 page.setDefaultTimeout(6200)
 if(process.argv[2])await require('./'+process.argv[2])(page,snap)
 else await snap('village')
 if(errors.length)throw Error(errors.join(','))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
