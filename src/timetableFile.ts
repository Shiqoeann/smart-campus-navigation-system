import {readGrid} from './gridTimetable';
const load = (url: string) => import(/* @vite-ignore */ url);
export async function extractTimetableFile(file: File): Promise<string> {
  if(!file.size||file.size>10*1024*1024) throw Error('Choose a nonempty file under 10 MB.');
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'csv' || ext === 'txt') return file.text();
  if (ext === 'xlsx') {
    const x = await load('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm');
    const book = x.read(await file.arrayBuffer());
    return book.SheetNames.map((n: string) => x.utils.sheet_to_csv(book.Sheets[n])).join('\n');
  }
  let worker: any;
  const ocr = async (source: File | HTMLCanvasElement) => {
    if (!worker) {const t = await load('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/+esm'); worker = await t.createWorker('eng'); await worker.setParameters({tessedit_pageseg_mode:'6'});}
    return (await worker.recognize(source)).data.text as string;
  };
  try {
    if (!['pdf','png','jpg','jpeg','webp'].includes(ext||'')) throw Error('Choose an image, PDF, CSV, XLSX or TXT file.');
    if (ext !== 'pdf') {const img=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d')!.drawImage(img,0,0);img.close();return await readGrid(canvas,ocr) || await ocr(file);}
    const pdf = await load('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');
    pdf.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';
    const doc = await pdf.getDocument({data:await file.arrayBuffer()}).promise;
    try {
      const pages:string[]=[];const gridRows:any[]=[];
      for(let i=1;i<=doc.numPages;i++){
        const page=await doc.getPage(i),canvas=document.createElement('canvas'),viewport=page.getViewport({scale:2});
        canvas.width=viewport.width;canvas.height=viewport.height;
        await page.render({canvasContext:canvas.getContext('2d')!,viewport}).promise;
        const grid=await readGrid(canvas,ocr);
        if(grid)gridRows.push(...JSON.parse(grid.slice(14)));
        else {const content=await page.getTextContent();pages.push(content.items.map((v:any)=>v.str||'').join(' '));}
      }
      return gridRows.length?'MKU_GRID_JSON\n'+JSON.stringify(gridRows):pages.join('\n');
    } finally {await doc.destroy();}
  } finally {if(worker) await worker.terminate();}
}
