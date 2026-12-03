import React, { useState } from 'react';
import { ArrowLeft, BookText, PlusCircle, Trash2 } from 'lucide-react';
import { MISSIONS, OFFICIAL_ASSETS } from '../data/curriculum';
import type { JournalEntry, MissionId } from '../types/lab';
import { CompanionBanner } from './EthnoArtwork';

interface JournalViewProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onBack?: () => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  onAddEntry,
  onDeleteEntry,
  onBack,
}) => {
  const [missionFilter, setMissionFilter] = useState<string>('all');
  const [missionId, setMissionId] = useState<MissionId | 'umum'>('umum');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filtered =
    missionFilter === 'all'
      ? entries
      : entries.filter((e) => e.missionId === missionFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (title.trim().length < 3 || content.trim().length < 10) {
      setErrorMsg('Isi judul catatan (min. 3 huruf) dan isi pengamatan (min. 10 huruf).');
      return;
    }
    onAddEntry({
      id: `jrn-${Date.now()}`,
      missionId,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toLocaleString('id-ID'),
    });
    setTitle('');
    setContent('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {onBack && (
        <div className="ethno-wood-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-extrabold text-[#F3C45B] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Peta Petualangan
          </button>
          <select
            value={missionFilter}
            onChange={(e) => setMissionFilter(e.target.value)}
            aria-label="Filter jurnal berdasarkan misi"
            className="rounded-xl bg-[#194B2F] border border-[#D99B26]/65 px-3 py-1.5 text-xs font-bold text-[#FCF7EB]"
          >
            <option value="all">Semua Misi ({entries.length})</option>
            <option value="umum">Catatan Umum</option>
            {MISSIONS.map((m) => (
              <option key={m.id} value={m.id}>
                Misi {m.order}: {m.mapTitle}
              </option>
            ))}
          </select>
        </div>
      )}

      <CompanionBanner
        character="banyu"
        missionTag="Jurnal Eksperimen & Budaya"
        title="Jurnal Belajar Siswa"
        subtitle="Catat pengamatan bunyi, refleksi budaya, dan temuan perakitanmu secara jujur."
      />

      <form onSubmit={handleSubmit} className="ethno-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookText className="w-5 h-5 text-[#9A5B13]" />
          <h2 className="text-base font-extrabold text-[#123823]">
            Tambah Catatan Jurnal Baru
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="jrn-title" className="block text-xs font-bold text-[#123823] mb-1">
              Judul Catatan
            </label>
            <input
              id="jrn-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Perbandingan nada bilah 1 dan bilah 5"
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-2 text-sm text-[#123823]"
            />
          </div>
          <div>
            <label htmlFor="jrn-mission" className="block text-xs font-bold text-[#123823] mb-1">
              Kaitan Misi
            </label>
            <select
              id="jrn-mission"
              value={missionId}
              onChange={(e) => setMissionId(e.target.value as MissionId | 'umum')}
              className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 px-3 py-2 text-sm text-[#123823]"
            >
              <option value="umum">Catatan Umum</option>
              {MISSIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  Misi {m.order}: {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="jrn-content" className="block text-xs font-bold text-[#123823] mb-1">
            Isi Pengamatan / Refleksi
          </label>
          <textarea
            id="jrn-content"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan hasil pengamatanmu dengan jujur..."
            className="w-full rounded-xl bg-white border-2 border-[#C78C26]/50 p-3 text-sm text-[#123823]"
          />
        </div>

        {errorMsg && <p className="text-xs font-bold text-[#991B1B]">{errorMsg}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#EBB33E] text-[#1D1206] text-sm font-extrabold cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          Simpan ke Jurnal
        </button>
      </form>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="ethno-card rounded-2xl p-6 text-center space-y-2">
            <img
              src={OFFICIAL_ASSETS.props.bingkaiKayu}
              alt=""
              className="w-24 h-20 object-contain mx-auto opacity-80"
            />
            <p className="text-sm font-semibold text-[#2E543D]">
              Belum ada catatan jurnal pada kategori ini.
            </p>
          </div>
        ) : (
          filtered.map((entry) => (
            <article
              key={entry.id}
              className="ethno-card rounded-2xl p-4 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-xs text-[#9A5B13] font-extrabold">
                  {entry.missionId === 'umum'
                    ? 'Catatan Umum'
                    : `Misi ${entry.missionId.toUpperCase()}`}{' '}
                  · <span className="text-[#5C3416] font-semibold">{entry.createdAt}</span>
                </div>
                <h3 className="text-base font-extrabold text-[#123823]">{entry.title}</h3>
                <p className="text-sm text-[#244431] leading-snug">{entry.content}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteEntry(entry.id)}
                aria-label={`Hapus catatan jurnal ${entry.title}`}
                className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FEE2E2] shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
