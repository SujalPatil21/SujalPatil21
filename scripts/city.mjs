import fs from 'node:fs';
const user = process.env.GITHUB_OWNER || 'SujalPatil21';
const htmlPath = process.argv[2];
let days;
if (htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const counts = new Map([...html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)]
    .map(m => [m[1], m[2] === 'No' ? 0 : Number(m[2].replaceAll(',', ''))]));
  days = [...html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*\bid="([^"]+)"[^>]*>/g)]
    .map(m => ({date:m[1], contributionCount:counts.get(m[2])}));
  if (days.some(d => !Number.isFinite(d.contributionCount))) throw Error('Missing public contribution tooltip');
} else {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw Error('GITHUB_TOKEN missing');
  const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}';
  const r = await fetch('https://api.github.com/graphql', {
    method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'github-profile-city'},
    body:JSON.stringify({query,variables:{login:user}})
  });
  const result=await r.json();
  if (!r.ok || result.errors) throw Error(JSON.stringify(result.errors || result));
  days=result.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays);
}
days.sort((a,b)=>a.date.localeCompare(b.date));
if (days.length < 350 || days.length > 380 || days.some(d=>!Number.isSafeInteger(d.contributionCount)||d.contributionCount<0)) throw Error('Invalid contribution data');
const total=days.reduce((n,d)=>n+d.contributionCount,0), active=days.filter(d=>d.contributionCount>0).length, peak=Math.max(1,...days.map(d=>d.contributionCount));
const start = new Date(days[0].date+'T00:00:00Z');
const sunday = +start - start.getUTCDay()*86400000;
const pos=days.map(d=>{const diff=Math.round((Date.parse(d.date+'T00:00:00Z')-sunday)/86400000);return {...d,w:Math.floor(diff/7),r:diff%7}});
const maxW=Math.max(...pos.map(d=>d.w));
const p=(w,r)=>[110+w*13.7-r*8.2,139+w*3.0+r*8.3];
const fmt=n=>Number(n.toFixed(1));
const point=(x,y)=>fmt(x)+','+fmt(y);
const face=(ps,fill)=>'<polygon points="'+ps.map(v=>point(...v)).join(' ')+'" fill="'+fill+'" stroke="#0D1117" stroke-width=".65" stroke-linejoin="round"/>';
const box=d=>{
  let [x,y]=p(d.w,d.r), h=d.contributionCount?8+70*Math.log1p(d.contributionCount)/Math.log1p(peak):1;
  const a=[x,y],b=[x+12.4,y+2.72],c=[x+4.95,y+10.2],e=[x-7.45,y+7.48];
  const top=q=>[q[0],q[1]-h];
  const ratio=d.contributionCount/peak;
  let colors=d.contributionCount===0?['#25282E','#161B22','#1D2229']:ratio>.50?['#FFD27E','#A23D15','#E86A26']:ratio>.18?['#FF9D54','#743518','#BD4B20']:['#BD592B','#613017','#9A431F'];
  return '<g><title>'+d.date+': '+d.contributionCount+' contributions</title>'+face([top(e),top(c),c,e],colors[1])+face([top(b),top(c),c,b],colors[2])+face([top(a),top(b),top(c),top(e)],colors[0])+'</g>';
};
const base=[p(-.45,-.45),p(maxW+1.45,-.45),p(maxW+1.45,7.45),p(-.45,7.45)];
const baseShadow=base.map(([x,y])=>[x,y+8]);
const blocks=pos.sort((a,b)=>(a.w*3+a.r*8.3)-(b.w*3+b.r*8.3)).map(box).join('');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="440" viewBox="0 0 900 440" role="img" aria-label="Three dimensional GitHub contributions: '+total+' contributions across '+active+' active days"><rect width="900" height="440" rx="16" fill="#0D1117"/><g font-family="monospace"><text x="36" y="40" font-size="16" font-weight="bold" fill="#FF914D">sujal@github:~/city</text><text x="36" y="70" font-size="13" fill="#B4BBC6">'+days[0].date+' — '+days.at(-1).date+'</text><text x="864" y="42" text-anchor="end" font-size="23" font-weight="bold" fill="#F0F3F6">'+total.toLocaleString('en-US')+'</text><text x="864" y="62" text-anchor="end" font-size="12" fill="#B4BBC6">CONTRIBUTIONS</text></g>'+face(baseShadow,'#191D25')+face(base,'#303741')+blocks+'<g font-family="monospace"><text x="37" y="406" font-size="12" fill="#B4BBC6">'+active+' active days  ·  '+Math.max(...days.map(d=>d.contributionCount))+' peak daily contributions</text><text x="863" y="406" text-anchor="end" font-size="12" fill="#B4BBC6">Each tower = one day · height = log(count + 1)</text></g></svg>';
fs.mkdirSync('assets',{recursive:true});
fs.writeFileSync('assets/github-city.svg',svg);
console.log('Generated city: '+days.length+' days, '+total+' contributions.');
