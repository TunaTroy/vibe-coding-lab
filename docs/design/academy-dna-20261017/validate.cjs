// Validate documentation examples with the versions already installed in repo.
const fs=require('fs');
const path=require('path');
const http=require('http');
const crypto=require('crypto');
const assert=require('assert/strict');
const root=path.resolve(__dirname,'../../..');
const parser=require(path.join(root,'frontend/node_modules/@babel/parser'));
const postcss=require(path.join(root,'frontend/node_modules/postcss'));
const tailwind=require(path.join(root,'frontend/node_modules/tailwindcss'));
const {chromium}=require(path.join(root,'.local-backups/level3-uat-tools/node_modules/playwright-core'));
const html=fs.readFileSync(path.join(__dirname,'specimen.html'),'utf8');
let browser;
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname;
  if(name==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);}
  else if(name==='/tokens.example.css'){res.setHeader('Content-Type','text/css');res.end(fs.readFileSync(path.join(__dirname,'tokens.example.css')));}
  else {res.statusCode=404;res.end();}
});
async function main(){
  const result={checks:[],viewports:[],pageErrors:[]};
  parser.parse(fs.readFileSync(path.join(__dirname,'components.example.jsx'),'utf8'),{sourceType:'module',plugins:['jsx']});
  parser.parse(fs.readFileSync(path.join(__dirname,'tailwind.example.js'),'utf8'),{sourceType:'module'});
  postcss.parse(fs.readFileSync(path.join(__dirname,'tokens.example.css'),'utf8'));
  result.checks.push('JSX/ESM/CSS syntax valid; JSX excerpts intentionally not executable components');
  const source=fs.readFileSync(path.join(__dirname,'tailwind.example.js'),'utf8');
  const {matchbookTheme}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const compiled=await postcss([tailwind({content:[{raw:'<div class="bg-dna-shell/95 text-dna-selected rounded-dna-panel text-dna-reading shadow-dna-raised"></div>',extension:'html'}],theme:{extend:matchbookTheme},corePlugins:{preflight:false}})]).process('@tailwind utilities;',{from:undefined});
  assert(compiled.css.includes('var(--dna-shell) / 0.95'));
  assert(compiled.css.includes('var(--dna-radius-panel)'));
  fs.writeFileSync(path.join(__dirname,'tailwind-compiled.example.css'),compiled.css);
  result.checks.push('Tailwind 3.4.19 generates CSS variable color with /95 opacity');
  await new Promise(resolve=>server.listen(4351,'127.0.0.1',resolve));
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({reducedMotion:'reduce'});
  await context.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:4351'?route.continue():route.abort());
  const page=await context.newPage();
  page.on('pageerror',e=>result.pageErrors.push(e.message));
  for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:width===390?844:900});await page.goto('http://127.0.0.1:4351');
    const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,title:getComputedStyle(document.querySelector('h1')).fontSize,buttons:[...document.querySelectorAll('button')].map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))}));
    assert.equal(metrics.width,metrics.scroll);assert(metrics.buttons.every(b=>b.h>=48&&b.w>=48));
    await page.screenshot({path:path.join(__dirname,`proposal-${width}.png`),fullPage:true});result.viewports.push(metrics);
  }
  const before=JSON.parse(fs.readFileSync(path.join(__dirname,'source-before.json'),'utf8'));
  const changed=Object.entries(before).filter(([file,hash])=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')!==hash).map(([f])=>f);
  assert.equal(changed.length,0);assert.equal(result.pageErrors.length,0);
  result.checks.push('All 75 frontend source/config/package files unchanged');
  fs.writeFileSync(path.join(__dirname,'validation.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
