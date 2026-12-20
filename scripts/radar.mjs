import fs from 'node:fs';
const user=process.env.GITHUB_OWNER || 'SujalPatil21';
let repos=[];
if(process.argv[2]) repos=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
else {
  if(!process.env.GITHUB_TOKEN)throw Error('GITHUB_TOKEN missing');
  for(let page=1;page<=20;page++){
    const response=await fetch('https://api.github.com/users/'+encodeURIComponent(user)+'/repos?type=owner&per_page=100&page='+page,{headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,'User-Agent':'profile-language-radar',Accept:'application/vnd.github+json'}});
    if(!response.ok)throw Error('GitHub API '+response.status);
    const batch=await response.json();
    repos.push(...batch);
    if(batch.length<100)break;
  }
}
const counts={};
for(const repo of repos)if(!repo.fork&&!repo.archived&&repo.language)counts[repo.language]=(counts[repo.language]||0)+1;
const data=Object.entries(counts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6);
if(data.length<3)throw Error('Not enough language data');
const max=Math.max(...data.map(x=>x[1])),n=data.length;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pt=(i,r)=>[254+Math.sin(i*2*Math.PI/n)*r,192-Math.cos(i*2*Math.PI/n)*r];
const coords=ps=>ps.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="340" viewBox="0 0 900 340" role="img" aria-label="Primary language counts across public non-fork, non-archived repositories"><rect width="900" height="340" rx="16" fill="#0D1117"/><g font-family="monospace"><text x="32" y="36" font-size="16" fill="#FF914D" font-weight="bold">~/language-radar</text><text x="868" y="36" text-anchor="end" font-size="12" fill="#AEB7C1">PUBLIC REPOSITORY MIX</text>';
for(let level=1;level<=4;level++)svg+='<polygon points="'+coords(data.map((_,i)=>pt(i,100*level/4)))+'" fill="none" stroke="#39414A" stroke-width="1"/>';
for(let i=0;i<n;i++){
  const p=pt(i,100); svg+='<line x1="254" y1="192" x2="'+p[0]+'" y2="'+p[1]+'" stroke="#39414A"/>';
  const q=pt(i,125), anchor=q[0]<235?'end':q[0]>275?'start':'middle';
  svg+='<text x="'+q[0]+'" y="'+(q[1]+4)+'" text-anchor="'+anchor+'" font-size="13" fill="#DDE2E8">'+esc(data[i][0])+'</text>';
}
const actual=data.map((d,i)=>pt(i,100*d[1]/max));
svg+='<polygon points="'+coords(actual)+'" fill="#E85D25" fill-opacity=".27" stroke="#FF914D" stroke-width="2.5"/>';
for(const [x,y] of actual)svg+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#FFD4A8"/>';
for(let i=0;i<n;i++){
  const [label,count]=data[i], y=82+i*37;
  svg+='<text x="510" y="'+y+'" font-size="13" fill="#DDE2E8">'+esc(label)+'</text><rect x="676" y="'+(y-10)+'" width="150" height="10" rx="5" fill="#222932"/><rect x="676" y="'+(y-10)+'" width="'+150*count/max+'" height="10" rx="5" fill="#E85D25"/><text x="865" y="'+y+'" text-anchor="end" font-size="13" fill="#F0F3F6">'+count+'</text>';
}
svg+='<text x="510" y="314" font-size="11" fill="#AEB7C1">Primary language counts, not skill ratings</text></g></svg>';
fs.mkdirSync('assets',{recursive:true});fs.writeFileSync('assets/language-radar.svg',svg);
console.log('Language radar:',data);
