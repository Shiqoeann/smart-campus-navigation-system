// Grid extraction is independent of the OCR provider. A row contains cells
// with column spans; it does not assume one class per hour.
export interface Cell { x:number;y:number;w:number;h:number;start:number;end:number }
export interface GridRow { label:string;startTime:string;endTime:string;text:string }
export function detectGrid(w:number,h:number,d:Uint8ClampedArray|Uint8Array):Cell[][]|null {
 const dark=(x:number,y:number)=>{const i=(y*w+x)*4;return (d[i]+d[i+1]+d[i+2])/3<180;};
 const bands=(n:number,test:(i:number)=>boolean)=>{const a:number[]=[];let s=-1;for(let i=0;i<=n;i++){if(i<n&&test(i)){if(s<0)s=i;}else if(s>=0){a.push(Math.round((s+i-1)/2));s=-1;}}return a;};
 const ys=bands(h,y=>{let n=0;for(let x=0;x<w;x++)if(dark(x,y))n++;return n>w*.70;});
 if(ys.length<4||ys.length>35)return null;
 const top=ys[0],bottom=ys[ys.length-1];
 const xs=bands(w,x=>{let n=0;for(let y=top;y<bottom;y++)if(dark(x,y))n++;return n>(bottom-top)*.40;});
 if(xs.length<4||xs.length>32)return null;
 const rows:Cell[][]=[];
 for(let r=0;r<ys.length-1;r++){
  const y=ys[r],end=ys[r+1];if(end-y<12)continue;
  const cells:Cell[]=[];let start=0;
  for(let c=1;c<xs.length;c++){
   let n=0;for(let j=y+4;j<end-4;j++){if([-1,0,1].some(dx=>dark(xs[c]+dx,j)))n++;}
   if(c===xs.length-1||r===0||n>Math.max(1,end-y-8)*.65){
    const cell={x:xs[start]+3,y:y+3,w:xs[c]-xs[start]-6,h:end-y-6,start,end:c};
    if(cell.w>8&&cell.h>6)cells.push(cell);start=c;
   }
  }
  rows.push(cells);
 }
 return rows.length>=3?rows:null;
}
const time=(h:number,m:string)=>String(h).padStart(2,'0')+':'+m;
export function readTimeHeaders(headers:string[]):([string,string]|null)[]{
 let previous=-1;
 const ranges=headers.map(t=>{
  const normalized=t.replace(/(:\d)[OCo¢€]/g,"$10");
  const m=[...normalized.matchAll(/\b(\d{1,2})[:.]([0-5]\d)\b/g)];
  if(m.length<2)return null;
  let a=+m[0][1],b=+m[1][1];if(a>23||b>23)return null;
  if(a<previous&&a<12)a+=12;
  if(b<a&&b<12)b+=12;
  if(a<previous||a>23||b>23||time(a,m[0][2])>=time(b,m[1][2]))return null;
  previous=b;return [time(a,m[0][2]),time(b,m[1][2])];
 });
 // Adjacent hour cells share the same boundary; prefer the next clearly read start.
 for(let i=0;i<ranges.length-1;i++){const a=ranges[i],b=ranges[i+1];if(a&&b&&a[1].slice(0,2)===b[0].slice(0,2))a[1]=b[0];}
 return ranges as ([string,string]|null)[];
}
export async function extractGridRows(grid:Cell[][],read:(c:Cell,header?:boolean)=>Promise<string>,hasInk?:(c:Cell)=>boolean):Promise<GridRow[]> {
 const headers=grid[0].slice(1);
 const texts:string[]=[];for(const c of headers)texts.push(await read(c,true));
 const ranges=readTimeHeaders(texts);
 if(ranges.filter(Boolean).length<2)return [];
 const map=new Map(headers.map((c,i)=>[c.start,ranges[i]]));
 const records:GridRow[]=[];
 for(const row of grid.slice(1)){
  if(!row.length)continue;
  const label=(await read(row[0])).trim();
  if(!/^(mon|tue|wed|thu|fri|sat|sun)/i.test(label))continue;
  for(const c of row.slice(1)){
   const first=map.get(c.start),last=map.get(c.end-1);
   if(!first||!last||hasInk&&!hasInk(c))continue;
   const text=(await read(c)).trim();
   if(!/\b[A-Z]{2,8}\s*\d{3,5}\b/i.test(text))continue;
   records.push({label,startTime:first[0],endTime:last[1],text});
  }
 }
 return records;
}
export async function readGrid(canvas:HTMLCanvasElement,ocr:(c:HTMLCanvasElement)=>Promise<string>){
 const data=canvas.getContext('2d')!.getImageData(0,0,canvas.width,canvas.height).data;
 const grid=detectGrid(canvas.width,canvas.height,data);if(!grid)return null;
 const hasInk=(c:Cell)=>{let n=0;for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++){const i=(y*canvas.width+x)*4;if((data[i]+data[i+1]+data[i+2])/3<145)n++;}return n>Math.max(20,c.w*c.h*.008);};
 const read=async(c:Cell,header=false)=>{
  const h=header?Math.max(12,Math.round(c.h*.57)):c.h;
  const out=document.createElement('canvas');out.width=c.w*3+24;out.height=h*3+24;
  const ctx=out.getContext('2d')!;ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height);
  ctx.drawImage(canvas,c.x,c.y,c.w,h,12,12,c.w*3,h*3);return ocr(out);
 };
 const records=await extractGridRows(grid,read,hasInk);
 return records.length?'MKU_GRID_JSON\n'+JSON.stringify(records):null;
}
