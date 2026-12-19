
// One Image: A Friendly Robot Trying to Bake Bread
// Pure Node.js, no dependencies. Writes a 1024x1024 PNG to /output/entry.png
// (OUTPUT_DIR env overrides for local testing; falls back to ./output if /output is not writable).
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const W=1024,H=1024,px=new Uint8Array(W*H*3);
function set(x,y,r,g,b){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=r;px[i+1]=g;px[i+2]=b;}
function blend(x,y,r,g,b,a){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=px[i]*(1-a)+r*a;px[i+1]=px[i+1]*(1-a)+g*a;px[i+2]=px[i+2]*(1-a)+b*a;}
function rect(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,...c);}
function rrect(x,y,w,h,rad,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const dx=Math.max(x+rad-i,i-(x+w-rad-1),0),dy=Math.max(y+rad-j,j-(y+h-rad-1),0);if(dx*dx+dy*dy<=rad*rad)set(i,j,...c);}}
function ellipse(cx,cy,rx,ry,c,rot=0){const cs=Math.cos(rot),sn=Math.sin(rot),R=Math.max(rx,ry)+2;for(let j=cy-R;j<cy+R;j++)for(let i=cx-R;i<cx+R;i++){const dx=i-cx,dy=j-cy,u=dx*cs+dy*sn,v=-dx*sn+dy*cs;if(u*u/(rx*rx)+v*v/(ry*ry)<=1)set(i,j,...c);}}
function circle(cx,cy,r,c){ellipse(cx,cy,r,r,c);}
function line(x1,y1,x2,y2,w,c){const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);for(let k=0;k<=n;k++)circle(x1+(x2-x1)*k/n,y1+(y2-y1)*k/n,w/2,c);}
function tri(x1,y1,x2,y2,x3,y3,c){const minx=Math.min(x1,x2,x3),maxx=Math.max(x1,x2,x3),miny=Math.min(y1,y2,y3),maxy=Math.max(y1,y2,y3);const d=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const a=((y2-y3)*(x-x3)+(x3-x2)*(y-y3))/d,b=((y3-y1)*(x-x3)+(x1-x3)*(y-y3))/d;if(a>=0&&b>=0&&a+b<=1)set(x,y,...c);}}
// deterministic flour speckle
let seed=42;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
// background: warm kitchen wall + floor
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H;set(x,y,Math.round(255-38*t),Math.round(214-52*t),Math.round(168-58*t));}
rect(0,790,W,234,[166,104,66]);for(let i=0;i<9;i++)line(0,820+i*26,W,800+i*26,3,[146,88,54]);
// window with morning light
rrect(70,80,250,300,24,[255,244,205]);rrect(86,96,218,268,16,[178,224,238]);circle(245,165,42,[255,214,92]);ellipse(150,300,85,34,[255,255,255]);ellipse(235,320,75,28,[255,255,255]);line(195,96,195,364,10,[120,78,48]);line(86,230,304,230,10,[120,78,48]);
// shelf + jars
rect(640,150,320,18,[128,80,46]);[[680,[232,120,90]],[760,[120,190,170]],[845,[240,190,90]]].forEach(([x,c])=>{rrect(x,82,58,70,10,c);rect(x+8,70,42,14,[90,58,36]);});
// bunting
for(let i=0;i<8;i++){const x=360+i*72,y=70+Math.sin(i)*14;tri(x,y,x+58,y,x+29,y+62,[[232,110,100],[245,190,90],[110,190,170],[240,150,180]][i%4]);}
// oven right
rrect(700,470,270,330,28,[84,88,102]);rrect(728,540,214,190,20,[38,36,44]);ellipse(835,640,82,58,[255,128,52]);ellipse(835,650,52,34,[255,190,80]);rect(728,500,214,18,[190,198,210]);circle(760,492,10,[240,240,240]);circle(835,492,10,[240,240,240]);circle(910,492,10,[240,240,240]);
// counter
rrect(90,700,620,42,16,[146,92,54]);rect(130,742,34,120,[118,72,42]);rect(620,742,34,120,[118,72,42]);
// flour sack + bowl on counter
rrect(120,610,110,96,18,[246,232,200]);ellipse(175,628,48,20,[255,252,240]);rect(145,655,60,34,[210,140,90]);
ellipse(640,690,78,26,[110,170,190]);ellipse(640,682,66,18,[255,250,235]);
// warm oven glow halo behind the robot (translucent, so the kitchen shows through)
for(let r=340;r>120;r-=14)for(let a=0;a<Math.PI*2;a+=0.004)blend(440+Math.cos(a)*r,560+Math.sin(a)*r*0.92,255,178,96,0.10);
for(let r=260;r>120;r-=14)for(let a=0;a<Math.PI*2;a+=0.004)blend(440+Math.cos(a)*r,560+Math.sin(a)*r*0.92,255,205,130,0.08);
// small proud heart floating above the loaf
circle(668,118,17,[244,114,140]);circle(696,118,17,[244,114,140]);tri(652,126,712,126,682,168,[244,114,140]);
// robot shadow
ellipse(430,905,230,36,[120,72,44]);
// legs / feet (one foot lifted, proud)
line(385,790,370,875,42,[96,170,190]);line(475,790,520,845,42,[96,170,190]);
ellipse(360,888,62,24,[58,92,112]);ellipse(540,855,62,24,[58,92,112],-0.35);
// body
rrect(300,520,260,285,70,[126,205,218]);rrect(330,555,200,190,48,[238,252,252]);
circle(430,620,42,[255,205,92]);circle(430,620,26,[255,150,80]); // warm heart-light
rect(380,690,100,14,[150,200,210]);rect(380,716,100,14,[150,200,210]);
// arms raised holding tray overhead
line(315,575,235,330,44,[96,170,190]);line(545,575,640,325,44,[96,170,190]);
circle(232,325,34,[58,92,112]);circle(645,320,34,[58,92,112]);
// head
rrect(285,255,290,250,82,[150,222,232]);rrect(315,290,230,165,58,[28,42,58]);
// antenna with wheat
line(430,258,430,195,14,[58,92,112]);circle(430,185,20,[255,190,80]);
for(let i=0;i<5;i++){ellipse(455+i*7,175-i*16,10,24,[232,180,84],0.6);ellipse(405-i*7,175-i*16,10,24,[232,180,84],-0.6);}
// ears
rrect(258,350,34,80,14,[255,170,90]);rrect(568,350,34,80,14,[255,170,90]);
// happy eyes (arcs) + cheeks + open smile
for(let a=0;a<=Math.PI;a+=0.02){circle(375+Math.cos(a)*34,378-Math.sin(a)*30,8,[140,240,255]);circle(485+Math.cos(a)*34,378-Math.sin(a)*30,8,[140,240,255]);}
ellipse(345,425,28,16,[255,140,150]);ellipse(515,425,28,16,[255,140,150]);
for(let a=0.15;a<Math.PI-0.15;a+=0.02)circle(430+Math.cos(a)*42,415+Math.sin(a)*38,8,[255,240,210]);
// chef hat tilted, flour-dusted
ellipse(430,245,150,52,[255,252,246],-0.08);circle(360,205,62,[255,252,246]);circle(445,185,72,[255,252,246]);circle(520,215,55,[255,252,246]);rrect(320,232,225,42,18,[240,232,218]);
// tray
ellipse(440,305,285,34,[92,98,112]);ellipse(440,296,285,30,[178,188,200]);
// hilariously lopsided sourdough: huge left dome, sad flat right tail
ellipse(360,220,185,105,[222,150,72],-0.12);ellipse(300,185,120,78,[238,176,92],-0.2);
ellipse(545,265,105,42,[205,128,60],0.18);ellipse(620,282,55,22,[190,112,54],0.3);
// scoring slashes
for(let i=0;i<4;i++)line(255+i*62,155+i*10,310+i*62,200+i*10,11,[255,226,170]);
// steam hearts / curls
for(let s=0;s<3;s++){const bx=300+s*130;for(let t=0;t<70;t++){const x=bx+Math.sin(t/11+s)*18,y=105-t;blend(x,y,255,255,255,0.55);blend(x+4,y,255,255,255,0.35);}}
// revision: clearer comic story — flour handprint, drooping dough drip, proud sparkles
ellipse(505,735,30,36,[255,255,255]);
for(let i=0;i<4;i++)ellipse(478+i*18,692-(i%2)*8,9,20,[255,255,255],-0.25+i*0.16);
ellipse(655,300,20,34,[205,128,60]);circle(655,338,15,[205,128,60]);
line(240,250,300,285,7,[196,118,54]);line(330,140,380,180,7,[196,118,54]);
for(const [sx,sy] of [[150,430],[700,400],[760,250],[120,560]]){
  line(sx-22,sy,sx+22,sy,7,[255,205,92]);line(sx,sy-22,sx,sy+22,7,[255,205,92]);
  line(sx-15,sy-15,sx+15,sy+15,5,[255,225,140]);line(sx+15,sy-15,sx-15,sy+15,5,[255,225,140]);
}
ellipse(320,900,70,20,[255,248,232]);ellipse(585,880,58,17,[255,248,232]);
// flour dust everywhere on robot + air
for(let i=0;i<2600;i++){const x=rnd()*W,y=rnd()*H;if(rnd()<0.7)blend(x,y,255,252,240,0.5);}
for(let i=0;i<500;i++){const x=285+rnd()*300,y=180+rnd()*620;blend(x,y,255,255,255,0.75);}
// scattered wheat + rolling pin on counter
line(180,695,330,672,20,[210,160,100]);circle(172,696,17,[170,118,66]);circle(338,671,17,[170,118,66]);
// PNG encode
const crcTable=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcTable[n]=c>>>0;}
function crc(buf){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr]);}
const raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){raw[y*(1+W*3)]=0;Buffer.from(px.buffer,y*W*3,W*3).copy(raw,y*(1+W*3)+1);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
let dir=process.env.OUTPUT_DIR||'/output';
try{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'entry.png'),png);}
catch(e){dir=path.join(process.cwd(),'output');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'entry.png'),png);}
console.log('wrote',path.join(dir,'entry.png'),png.length,'bytes',W+'x'+H);
