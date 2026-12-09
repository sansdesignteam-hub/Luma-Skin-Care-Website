import { defineConfig } from 'vite';
import { body } from './src/markup/page';

// Markup awal (navbar, Hero produk default, Intro, penanda section) dirender saat build dari modul yang sama
// dengan yang dipakai browser saat berganti produk, supaya HTML awal sudah berisi teks dan gambar LCP.
export default defineConfig({
  plugins: [{ name: 'luma-markup', transformIndexHtml: html => html.replace('<!--app-->', body()) }],
  build: { target: 'es2020', assetsInlineLimit: 0, modulePreload: { polyfill: false } },
  worker: { format: 'es' },
});
