// Local, explicitly labelled fixture preview. Never starts the backend or connects to a DB.
// All API fetches are routed to this process and stored in memory only.
const fs = require('fs'), path = require('path'), http = require('http'), Module = require('module');
const root = path.resolve(__dirname, '../../..');
const fixtureFile = path.join(root, 'scripts/qa/academy-ui/browser.cjs');
let source = fs.readFileSync(fixtureFile, 'utf8');
let prefix = source.slice(0, source.indexOf('const server ='));
prefix = prefix.replace("unlocked: true, isUnlocked: true, starsEarned: i < 2 ? 3 : 0", "unlocked: i < 3, isUnlocked: i < 3, passed: i < 2, starsEarned: i < 2 ? 3 : 0");
prefix = prefix.replace("passThreshold: 7, unlocked: true", "passThreshold: 7, unlocked: false");
prefix = prefix.replace("fs.mkdirSync(out, { recursive: true });", '');
const api = source.slice(source.indexOf('async function routeApi('), source.indexOf('async function levelRegression('))
  .replace("nodes: [...levels.slice(0, 5), boss, { ...levels[4], id: 'l6', order: 6, name: 'Bài học tiếp theo', unlocked: false, starsEarned: 0 }]", "nodes: [...levels.slice(0, 5), boss]");
const bossFactory = source.slice(source.indexOf('function bossAttempt()'), source.indexOf('async function routeApi('));
const m = new Module(fixtureFile, module); m.filename = fixtureFile; m.paths = Module._nodeModulePaths(path.dirname(fixtureFile));
m._compile(prefix + '\nconst base="http://127.0.0.1:4352";\n' + bossFactory + api + '\nmodule.exports={state,user,players,makeAttempt,complete,routeApi};', fixtureFile);
const {state,user,players,makeAttempt,complete,routeApi} = m.exports;
user.email = 'MinhAnh@example.test';
players.forEach((p,i) => {p.name=['Tuấn Anh','Hà Linh','Quang Minh','Minh Anh'][i];p.coins=[180,125,100,75][i];p.stars=[24,18,15,6][i];});
state.attempts[1] = complete(makeAttempt(1));
const dist = path.join(root, 'frontend/dist');
const injection = `<script>
  const originalFetch=window.fetch.bind(window);
  window.fetch=(input,init)=>{
    const url=new URL(typeof input==='string'?input:input.url,location.href);
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/auth/')||url.pathname==='/todos')
      return originalFetch(location.origin+url.pathname+url.search,init);
    if(url.origin!==location.origin)return Promise.reject(new TypeError('External requests disabled in fixture preview'));
    return originalFetch(input,init);
  };
</script>`;
const banner = '<div style="position:relative;z-index:100;padding:8px 16px;background:#fff7d9;color:#795300;font:600 13px/1.5 system-ui;text-align:center;border-bottom:1px solid #e8d99e">Bản xem thử UI · Toàn bộ tài khoản, tiến độ và Coin là dữ liệu mô phỏng. Không kết nối database.</div>';
http.createServer(async (req,res) => {
  const url=new URL(req.url,'http://127.0.0.1:4352');
  if(url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || url.pathname==='/todos') {
    try {
      let body=''; for await(const chunk of req) body+=chunk;
      await routeApi({
        request:()=>({url:()=>url.href,method:()=>req.method,postDataJSON:()=>body?JSON.parse(body):null}),
        fulfill:async data=>{res.writeHead(data.status||200,{'content-type':data.contentType||'application/json',...data.headers});res.end(data.body||'');},
        abort:async()=>{res.writeHead(503,{'content-type':'application/json'});res.end('{"message":"Fixture network error"}');},
        continue:()=>{throw Error('Unexpected API fallthrough');},
      });
    } catch(e) {res.writeHead(500,{'content-type':'application/json'});res.end(JSON.stringify({message:'Fixture endpoint unavailable'}));}
    return;
  }
  const resolved=path.resolve(dist,'.'+decodeURIComponent(url.pathname));
  const file=resolved.startsWith(dist+path.sep)&&fs.existsSync(resolved)&&fs.statSync(resolved).isFile()?resolved:path.join(dist,'index.html');
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');
  if(file.endsWith('index.html')) res.end(fs.readFileSync(file,'utf8').replace('<head>','<head>'+injection).replace('<body>','<body>'+banner));
  else res.end(fs.readFileSync(file));
}).listen(4352,'127.0.0.1',()=>console.log('Isolated fixture preview: http://127.0.0.1:4352/home'));
