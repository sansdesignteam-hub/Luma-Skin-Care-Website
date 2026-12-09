import { paintGlow, type GlowJob } from './glow-paint';

self.onmessage = (e: MessageEvent<GlowJob>) => {
  const job = e.data, px = paintGlow(job);
  (self as unknown as Worker).postMessage({ id: job.id, w: job.w, h: job.h, px }, [px.buffer]);
};
