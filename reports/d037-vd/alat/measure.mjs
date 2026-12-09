import sharp from 'sharp';
const lum=(r,g,b)=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
for(const f of process.argv.slice(2)){
  const {data,info}=await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});
  let dark=0,mid=0,light=0,n=info.width*info.height;
  for(let i=0;i<data.length;i+=3){const l=lum(data[i],data[i+1],data[i+2]); if(l<.03)dark++; else if(l>.5)light++; else mid++;}
  console.log(f.split('/').pop(),info.width+'x'+info.height,'dark<.03',(dark/n*100).toFixed(1)+'%','mid',(mid/n*100).toFixed(1)+'%','light>.5',(light/n*100).toFixed(1)+'%');
}
