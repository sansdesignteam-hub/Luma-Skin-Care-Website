// Flag tampilan yang bisa dibandingkan pengguna.
// CTA Hero (D-058): 'label' = teks + lingkaran kaca (default, nama aksesibel = teks terlihat);
// 'circle' = hanya lingkaran kaca, teks tetap ada untuk pembaca layar. Bisa juga dicoba tanpa build lewat ?cta=circle atau ?cta=label.
export const CTA_VARIANT: 'label' | 'circle' = 'label';

// Produk Hero 3D (D-068, D-070): false = HP (tata letak HP, lihat DESKTOP_MQ di hero/glow.ts) tetap memakai gambar diam dan
// tidak mengunduh 3D sama sekali. Desktop tidak terpengaruh. Dipakai bila 3D terasa berat di HP sungguhan.
export const HERO_3D_PHONE = true;
