import { paintGlow, type GlowJob } from './glow-paint';

// Bila OffscreenCanvas tersedia, worker langsung menghasilkan ImageBitmap (main thread hanya menukar bitmap).
// Bila tidak, piksel mentah dikirim dan main thread membuat bitmap.
self.onmessage = (e: MessageEvent<GlowJob>) => {
  const job = e.data, px = paintGlow(job), post = (self as unknown as Worker).postMessage.bind(self);
  if (typeof OffscreenCanvas !== 'undefined') {
    try {
      const c = new OffscreenCanvas(job.w, job.h), ctx = c.getContext('2d');
      if (ctx) {
        ctx.putImageData(new ImageData(px, job.w, job.h), 0, 0);
        const bmp = c.transferToImageBitmap();
        post({ id: job.id, w: job.w, h: job.h, bmp }, [bmp]);
        return;
      }
    } catch { /* jatuh ke jalur piksel */ }
  }
  post({ id: job.id, w: job.w, h: job.h, px }, [px.buffer]);
};
