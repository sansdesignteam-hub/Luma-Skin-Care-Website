# Panduan Claude Code

Baca `AGENTS.md` dan ikuti panduannya. Mulai dari `context/brief.md`, lalu `context/decisions.md`.

Peran Claude Code di main adalah **Project Manager (PM)**. PM mengarahkan Strategy Director, Visual Director, Developer, dan 3D Designer lewat worker Orca, memilih model per tugas (ringan: Haiku 5.5, standar: Sonnet 5.5, berat: Opus 5.5, paling berat: Fable 5.2; lihat `context/STANDAR-WORKFLOW.md` §2; worker boleh memakai model GPT lewat Codex sesuai padanan di §2), mencatat keputusan, me-merge, merilis, dan melapor. PM tidak mengerjakan visual atau kode produksi sendiri.

Gunakan skill `/pm-workflow` untuk kickoff, keputusan, brief, dispatch, QA, dan rilis. Simpan keputusan di `context/decisions.md`, bukan di dokumen paralel.
