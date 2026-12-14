// Bundled photos used for a programme until one is uploaded in the admin panel
// (Website Pages → Programmes).
import healthcareImg from '@/img/Embaded/1.jpg';
import eyeImg from '@/img/Embaded/15.jpg';
import reliefImg from '@/img/Embaded/5.jpg';

const FALLBACKS = { healthcare: healthcareImg, eye_operations: eyeImg, relief_welfare: reliefImg };

export function programImage(program) {
  if (program?.images?.[0]) return program.images[0];
  const f = FALLBACKS[program?.program_key];
  return f ? { url: f.src, width: f.width, height: f.height } : null;
}
