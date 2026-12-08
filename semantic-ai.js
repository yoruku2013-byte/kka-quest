import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
env.allowLocalModels=false;
env.useBrowserCache=true;
env.backends.onnx.wasm.numThreads=1;
let model,loading;
const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const criteria=[
[['berpikir logis dan sistematis','berpikir terstruktur dan runtut'],['menyelesaikan masalah','mencari solusi suatu persoalan']],
[['dekomposisi memecah masalah menjadi bagian kecil'],['pengenalan pola mencari kesamaan dan keteraturan'],['abstraksi mengambil informasi penting dan mengabaikan detail'],['algoritma langkah penyelesaian yang berurutan']],
[['data kualitatif kategori atau deskripsi','data kualitatif bukan angka'],['data kuantitatif angka jumlah ukuran'],['contoh kualitatif warna bentuk rasa sifat'],['contoh kuantitatif tinggi berat jumlah usia suhu']],
[],
[['data mentah menjadi informasi yang bermakna'],['keputusan berdasarkan fakta dan bukti','mengurangi kesalahan keputusan']],
[['informasi atau karya dalam format digital menggunakan perangkat elektronik'],['poster gambar foto teks digital','poster digital'],['podcast musik rekaman suara audio'],['video film animasi']],
[['hoaks berita palsu atau informasi bohong'],['memeriksa kebenaran sumber dan bukti','tidak menyebarkan berita sebelum verifikasi']],
[['audio berupa suara'],['video berupa gambar bergerak'],['mp3 wav aac'],['mp4 mov avi']],
[['kecerdasan buatan sistem komputer meniru kecerdasan manusia','mesin belajar pola data dan menyelesaikan tugas'],['pengenalan wajah membuka kunci wajah'],['asisten suara siri google assistant'],['rekomendasi video konten produk','prediksi teks koreksi otomatis']],
[['alat web Google untuk melatih model AI tanpa kode rumit'],['mengenali gambar suara pose','belajar melatih menguji model klasifikasi']]
];
const cache=new Map();
async function init(){
 if(model)return model;
 if(!loading)loading=pipeline('feature-extraction','Xenova/paraphrase-multilingual-MiniLM-L12-v2',{quantized:true,progress_callback:x=>{if(x.status==='progress')postMessage({type:'progress',file:x.file,percent:Math.round(x.progress||0)})}}).then(m=>{model=m;postMessage({type:'ready'});return m}).catch(e=>{loading=null;throw e});
 return loading;
}
async function embed(texts){const m=await init();const t=await m(texts,{pooling:'mean',normalize:true});return t.tolist()}
function cos(a,b){return a.reduce((sum,x,i)=>sum+x*b[i],0)}
function parts(s){return [...new Set([s,...s.split(/[;,.\n!?]|\bdan\b|\bserta\b/i).map(x=>x.trim()).filter(x=>x.length>4)])].slice(0,12)}
function gradeMath(a){const n=normalize(a);const result=/\b47\b/.test(n),step=/\b8\b/.test(n)&&(/tambah|naik|selisih|beda|plus|\+/.test(a.toLowerCase())||/39\s*\+\s*8/.test(a));return result&&step?3:result?2:step?1:0}
async function grade(n,answer,reference){
 const ix=n-36,a=normalize(answer),groups=criteria[ix];
 // Always invoke the trained multilingual model for semantic evidence.
 const chunks=parts(answer);const av=await embed(chunks);
 let refs=cache.get(n);if(!refs){const flat=[reference,...groups.flat()];refs=await embed(flat);cache.set(n,refs)}
 if(ix===3){const p=gradeMath(answer);return {points:p,review:false,feedback:p===3?'Hasil 47 dan pola +8 benar.':p===2?'Hasil benar; jelaskan pola +8.':p===1?'Pola benar; periksa hasil.':'Hasil dan pola belum tepat.'}}
 const overall=Math.max(...av.map(v=>cos(v,refs[0])));
 let j=1;const hits=groups.map(group=>{const vs=refs.slice(j,j+group.length);j+=group.length;return Math.max(...av.flatMap(v=>vs.map(r=>cos(v,r))))});
 // Similarity is not logical entailment. Ambiguous grades are flagged rather than forced.
 const strong=hits.filter(x=>x>=0.72).length,partial=hits.filter(x=>x>=0.56).length;
 let p=strong===groups.length?3:strong>=Math.ceil(groups.length/2)?2:strong>0||overall>=0.64?1:0;
 if(a===normalize(reference))p=3;
 // Numerical/format facts and explicit negation should not be inferred solely from embeddings.
 const review=a!==normalize(reference)&&(p<3||partial!==strong||/\b(tidak|bukan|salah|mustahil)\b/.test(a)||ix===1||ix===2||ix===5||ix===7||ix===8);
 return {points:p,review,feedback:review?'AI menemukan '+strong+' dari '+groups.length+' unsur kuat. Cocokkan dengan rubrik; skor sementara.':'AI menemukan kesesuaian makna dengan referensi.'};
}
let chain=Promise.resolve();
self.onmessage=e=>{const d=e.data;if(d.type==='init'){init().catch(e=>postMessage({type:'error',message:String(e.message||e)}));return}if(d.type==='grade'){chain=chain.catch(()=>{}).then(async()=>{try{const result=await grade(d.n,d.answer,d.reference);postMessage({type:'grade',id:d.id,...result})}catch(e){postMessage({type:'error',id:d.id,message:String(e.message||e)})}})}};
