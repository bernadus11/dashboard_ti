import React from 'react';
import { HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: 'Bagaimana cara membuat tiket baru?',
    answer: 'Gunakan tombol Create New Ticket di halaman Dashboard. Semua tiket akan otomatis muncul di halaman Tickets dan laporan.'
  },
  {
    question: 'Bagaimana saya melihat status tiket?',
    answer: 'Status tiket dapat dilihat di halaman Dashboard dan Tickets. Tiket juga dilengkapi label prioritas dan kategori.'
  },
  {
    question: 'Bagaimana cara melihat daftar pengguna?',
    answer: 'Buka halaman Users untuk melihat pengguna yang telah masuk ke website ini dari data Supabase.'
  },
  {
    question: 'Apa arti prioritas High dan Medium?',
    answer: 'High berarti perlu perhatian segera, sedangkan Medium berarti perlu ditindaklanjuti dalam waktu dekat.'
  }
];

export default function Help() {
  return (
    <div className="page help-page">
      <div className="page-header-row">
        <div>
          <h2 className="welcome-title">Help & FAQ</h2>
          <p className="welcome-sub">Panduan singkat untuk menggunakan dashboard ini dengan cepat.</p>
        </div>
      </div>

      <div className="help-intro-card">
        <div className="help-icon-wrap"><HelpCircle size={24} /></div>
        <div>
          <p className="help-lead">Jika Anda membutuhkan bantuan cepat, lihat jawaban singkat di bawah.</p>
          <p className="help-text">Halaman ini dibuat untuk membantu pengguna memahami alur tiket, pengguna, dan laporan tanpa perlu konfigurasi tambahan.</p>
        </div>
      </div>

      <div className="help-list">
        {faqs.map(item => (
          <article className="help-card" key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
