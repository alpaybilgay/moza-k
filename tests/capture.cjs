const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const [stage,base]=process.argv.slice(2);
const browser=await chromium.launch();
const dir='visual/'+stage;
fs.mkdirSync(dir,{recursive:true});
try{await Promise.all([[1440,900],[820,1180],[390,844]].map(async ([width,height])=>{
 const page=await browser.newPage({viewport:{width,height},timezoneId:'Europe/Istanbul',locale:'tr-TR'});
 await page.addInitScript(()=>{localStorage.setItem('adminToken','visual-fixture');Math.random=()=>0.42});
 await page.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(u.origin!==base)return r.abort();
 if(!u.pathname.startsWith('/api/'))return r.continue();
 return r.fulfill({json:{success:true,experiences:[],press:[],blogs:[],reviews:[],testimonials:[],summary:{todayCount:0,last7DaysCount:0,last30DaysCount:0,totalCount:0,recentVisits:[],dailyStats:[],topPages:[]}}});
 });
 for(const path of ['/','/hakkinda','/deneyim','/blog','/basinda','/iletisim','/rezervasyon','/yorumlar','/admin/login','/admin']){
 const response=await page.goto(base+path,{waitUntil:'load'});
 if(!response.ok())throw Error(path+response.status());
 for(const tab of path==='/admin'?['dashboard','yorumlar','experiences','bloglar','basinda']:['']){
 if(tab)await page.evaluate(t=>window.dispatchEvent(new CustomEvent('switchTab',{detail:t})),tab);
 await page.waitForTimeout(650);
 await page.evaluate(()=>document.fonts.ready);
 const name=width+'-'+(path.slice(1).replace('/','-')||'home')+tab;
 await page.screenshot({path:dir+'/'+name+'.png',animations:'disabled',fullPage:true});
 console.log(name,page.url(),(await page.locator('body').innerText()).slice(0,18));
 }
 }
}))}finally{await browser.close()}
})()
