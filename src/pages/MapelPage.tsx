import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { kurikulum, loadAllSubBabs, suaraScripts } from '../data/loader';
import { PixelBlockIcon, PixelStar } from '../components/PixelIcons';
import type { SubBabData } from '../types/curriculum';

export function MapelPage() {
  const { progress, speak, clickSfx, welcomeUnlocked } = useApp();
  const [query, setQuery] = useState('');
  const [allData, setAllData] = useState<SubBabData[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  useEffect(() => {
    if (welcomeUnlocked) {
      speak(suaraScripts.layar.mapel);
    }
  }, [welcomeUnlocked, speak]);

  useEffect(() => {
    if (!query.trim() || allData.length > 0) return;
    setLoadingSearch(true);
    loadAllSubBabs()
      .then((res) => setAllData(res))
      .finally(() => setLoadingSearch(false));
  }, [query, allData.length]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: {
      subBabId: string;
      mapelId: string;
      mapel: string;
      babNo: number;
      judul: string;
      snippet: string;
      jenis: string;
    }[] = [];

    for (const d of allData) {
      if (
        d.subBabJudul.toLowerCase().includes(q) ||
        d.babJudul.toLowerCase().includes(q) ||
        d.pengertian.toLowerCase().includes(q)
      ) {
        hits.push({
          subBabId: d.id,
          mapelId: d.mapelId,
          mapel: d.mapel,
          babNo: d.babNo,
          judul: d.subBabJudul,
          snippet: d.pengertian,
          jenis: 'Materi',
        });
        continue;
      }
      const kosa = d.kosakata.find(
        (k) => k.istilah.toLowerCase().includes(q) || k.arti.toLowerCase().includes(q)
      );
      if (kosa) {
        hits.push({
          subBabId: d.id,
          mapelId: d.mapelId,
          mapel: d.mapel,
          babNo: d.babNo,
          judul: `${kosa.istilah} — ${d.subBabJudul}`,
          snippet: kosa.arti,
          jenis: 'Kosakata',
        });
      }
    }
    return hits;
  }, [query, allData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-stone-600 dark:text-slate-300">
            Kelas 2 Semester Genap · Kurikulum Merdeka Fase A
          </p>
          <h1 className="font-pixel text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1">
            Pilih Dunia (Mata Pelajaran)
          </h1>
        </div>

        {/* Search materi & kosakata (BAGIAN 8.8) */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari materi atau kosakata..."
            aria-label="Cari materi atau kosakata"
            className="w-full pl-9 pr-9 py-2.5 text-sm rounded border-2 border-stone-800 dark:border-slate-600 bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {query.trim() && (
        <section className="board-panel p-4 sm:p-5 bg-white dark:bg-slate-900 space-y-3">
          <h2 className="text-sm font-bold text-stone-800 dark:text-slate-100">
            Hasil pencarian untuk &ldquo;{query.trim()}&rdquo;
          </h2>
          {loadingSearch ? (
            <p className="text-sm text-stone-500">Memuat data materi...</p>
          ) : searchResults.length === 0 ? (
            <p className="text-sm text-stone-500">
              Tidak ditemukan materi atau kosakata yang cocok. Coba kata lain seperti &ldquo;bandeng&rdquo;, &ldquo;sudut&rdquo;, &ldquo;hadis&rdquo;, atau &ldquo;krama&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-stone-200 dark:divide-slate-800">
              {searchResults.map((hit) => (
                <li key={`${hit.subBabId}-${hit.judul}`} className="py-2.5">
                  <Link
                    to={`/mapel/${hit.mapelId}/bab/${hit.babNo}?sub=${hit.subBabId}`}
                    onClick={clickSfx}
                    className="block hover:text-emerald-700 dark:hover:text-emerald-400"
                  >
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      {hit.jenis} · {hit.mapel} · Bab {hit.babNo}
                    </p>
                    <p className="font-bold text-sm sm:text-base">{hit.judul}</p>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                      {hit.snippet}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Inventory-style Subject Grid (BAGIAN 8.2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kurikulum.mapel.map((m) => {
          const subIds = m.bab.flatMap((b) => b.subBab.map((s) => s.id));
          const completed = subIds.filter(
            (id) => progress[id]?.materiDibaca || (progress[id]?.attempts || 0) > 0
          ).length;
          const stars = subIds.reduce((acc, id) => acc + (progress[id]?.stars || 0), 0);
          const maxStars = subIds.length * 3;
          const pct = subIds.length > 0 ? Math.round((stars / maxStars) * 100) : 0;

          return (
            <Link
              key={m.id}
              to={`/mapel/${m.id}`}
              onClick={clickSfx}
              className="board-panel p-5 bg-white dark:bg-slate-900 hover:-translate-y-0.5 transition-transform flex flex-col justify-between gap-4 group focus-visible:outline-3 focus-visible:outline-amber-500"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-13 h-13 rounded border-2 border-stone-800 dark:border-slate-600 flex items-center justify-center shrink-0 bg-stone-100 dark:bg-slate-800"
                    style={{ boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.14)' }}
                  >
                    <PixelBlockIcon name={m.ikon} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      {m.bab.length} Bab · {subIds.length * 20} PG
                      {m.opsional ? ' · Opsional' : ''}
                      {m.muatanLokal ? ' · Mulok Jatim' : ''}
                    </p>
                    <h2 className="font-bold text-base sm:text-lg text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 leading-snug mt-0.5">
                      {m.nama}
                    </h2>
                  </div>
                </div>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {m.deskripsi}
                </p>
              </div>

              {/* XP Progress Bar */}
              <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-stone-600 dark:text-slate-300">
                  <span>
                    {completed}/{subIds.length} dibuka
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    <PixelStar filled={stars > 0} className="w-3.5 h-3.5" />
                    {stars}/{maxStars}
                  </span>
                </div>
                <div className="xp-bar-track" aria-label={`Progres ${m.nama} ${pct}%`}>
                  <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
