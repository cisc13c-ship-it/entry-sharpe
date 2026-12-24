// Sharpe-ratio climb entry: volatility-targeted, momentum-filtered weights.
export const mean=a=>a.reduce((s,x)=>s+x,0)/Math.max(a.length,1);
export const stdev=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))||1e-9;};
export const sharpe=(r,rf=0)=> (mean(r)-rf)/stdev(r)*Math.sqrt(252);
// series: array of return arrays (one per asset). Returns long-only weights summing to <=1.
export function weights(series,{lookback=60,targetVol=0.10,maxWeight=0.35}={}){
  const stats=series.map(r=>{const s=r.slice(-lookback);return{m:mean(s),v:stdev(s)*Math.sqrt(252)};});
  let w=stats.map(({m,v})=>m>0?Math.min(maxWeight,(m/Math.max(v,1e-9)**2)):0);
  const sum=w.reduce((s,x)=>s+x,0); if(sum>0)w=w.map(x=>x/sum);
  const portVol=Math.sqrt(w.reduce((s,x,i)=>s+(x*stats[i].v)**2,0));
  const scale=portVol>0?Math.min(1,targetVol/portVol):0;
  return w.map(x=>x*scale);
}
export default weights;
