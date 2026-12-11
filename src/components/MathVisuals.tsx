export function MathVisualBlock({
  jenis,
  judul,
  isPrint = false,
}: {
  jenis?: string;
  judul?: string;
  isPrint?: boolean;
}) {
  const strokeMain = isPrint ? '#000000' : '#1e293b';
  const fillSoft = isPrint ? '#f3f3f3' : '#f8fafc';
  const accent = isPrint ? '#555555' : '#6d28d9';
  const accent2 = isPrint ? '#777777' : '#0ea5e9';
  const accent3 = isPrint ? '#444444' : '#16a34a';
  const frameClass = `my-4 p-3 rounded border ${
    isPrint
      ? 'border-black bg-white'
      : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800'
  } print-avoid-break`;
  const captionClass = `mt-2 text-center text-xs ${
    isPrint ? 'text-black' : 'text-stone-600 dark:text-slate-300'
  }`;

  if (jenis === 'pecahan') {
    return (
      <figure className={frameClass}>
        <svg
          viewBox="0 0 620 190"
          className="w-full max-w-2xl mx-auto h-auto"
          role="img"
          aria-label="Diagram pecahan setengah satu per dua dan seperempat satu per empat pada lingkaran dan persegi panjang"
        >
          {/* 1/2 Lingkaran */}
          <g transform="translate(80,75)">
            <circle cx="0" cy="0" r="46" fill={fillSoft} stroke={strokeMain} strokeWidth="2.5" />
            <path d="M 0 -46 A 46 46 0 0 0 0 46 Z" fill={accent} fillOpacity={isPrint ? '0.45' : '0.8'} stroke={strokeMain} strokeWidth="2" />
            <line x1="0" y1="-46" x2="0" y2="46" stroke={strokeMain} strokeWidth="2.5" />
            <text x="0" y="70" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>1/2 (Setengah)</text>
            <text x="0" y="86" textAnchor="middle" fontSize="10.5" fill={strokeMain}>1 dari 2 bagian sama besar</text>
          </g>

          {/* 1/2 Persegi Panjang */}
          <g transform="translate(185,43)">
            <rect x="0" y="0" width="54" height="64" fill={accent} fillOpacity={isPrint ? '0.45' : '0.8'} stroke={strokeMain} strokeWidth="2.2" />
            <rect x="54" y="0" width="54" height="64" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
            <text x="54" y="102" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>1/2 (Kotak)</text>
            <text x="54" y="118" textAnchor="middle" fontSize="10.5" fill={strokeMain}>2 bagian sama besar</text>
          </g>

          {/* Pemisah */}
          <line x1="316" y1="18" x2="316" y2="170" stroke="#9ca3af" strokeDasharray="4 4" />

          {/* 1/4 Lingkaran */}
          <g transform="translate(400,75)">
            <circle cx="0" cy="0" r="46" fill={fillSoft} stroke={strokeMain} strokeWidth="2.5" />
            <path d="M 0 0 L 0 -46 A 46 46 0 0 1 46 0 Z" fill={accent2} fillOpacity={isPrint ? '0.45' : '0.85'} stroke={strokeMain} strokeWidth="2" />
            <line x1="0" y1="-46" x2="0" y2="46" stroke={strokeMain} strokeWidth="2.2" />
            <line x1="-46" y1="0" x2="46" y2="0" stroke={strokeMain} strokeWidth="2.2" />
            <text x="0" y="70" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>1/4 (Seperempat)</text>
            <text x="0" y="86" textAnchor="middle" fontSize="10.5" fill={strokeMain}>1 dari 4 bagian sama besar</text>
          </g>

          {/* 1/4 Persegi Panjang */}
          <g transform="translate(485,43)">
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={i * 28}
                y="0"
                width="28"
                height="64"
                fill={i === 0 ? accent2 : fillSoft}
                fillOpacity={i === 0 ? (isPrint ? '0.45' : '0.85') : '1'}
                stroke={strokeMain}
                strokeWidth="2.2"
              />
            ))}
            <text x="56" y="102" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>1/4 (Kotak)</text>
            <text x="56" y="118" textAnchor="middle" fontSize="10.5" fill={strokeMain}>4 bagian sama besar</text>
          </g>
        </svg>
        {judul && (
          <figcaption className={captionClass}>
            {judul} (Diagram vektor presisi Matematika — bukan gambar AI)
          </figcaption>
        )}
      </figure>
    );
  }

  if (jenis === 'jam') {
    const clocks = [
      { label: 'Pukul 07.00', sub: 'Tujuh tepat', hour: 7, minute: 0, cx: 105 },
      { label: 'Pukul 09.00', sub: 'Sembilan tepat', hour: 9, minute: 0, cx: 310 },
      { label: 'Pukul 07.30', sub: 'Setengah delapan', hour: 7, minute: 30, cx: 515 },
    ];
    return (
      <figure className={frameClass}>
        <svg
          viewBox="0 0 620 205"
          className="w-full max-w-2xl mx-auto h-auto"
          role="img"
          aria-label="Tiga jam analog menunjukkan pukul 07.00, 09.00, dan 07.30"
        >
          {clocks.map((c) => {
            const r = 64;
            const cy = 82;
            const minAngle = ((c.minute * 6 - 90) * Math.PI) / 180;
            const hourAngle = (((c.hour % 12) * 30 + c.minute * 0.5 - 90) * Math.PI) / 180;
            const hx = c.cx + Math.cos(hourAngle) * 34;
            const hy = cy + Math.sin(hourAngle) * 34;
            const mx = c.cx + Math.cos(minAngle) * 48;
            const my = cy + Math.sin(minAngle) * 48;
            return (
              <g key={c.label}>
                <circle cx={c.cx} cy={cy} r={r} fill="#ffffff" stroke={strokeMain} strokeWidth="3" />
                {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
                  const a = ((idx * 30 - 90) * Math.PI) / 180;
                  const tx = c.cx + Math.cos(a) * 51;
                  const ty = cy + Math.sin(a) * 51 + 4;
                  const tickOutX = c.cx + Math.cos(a) * 63;
                  const tickOutY = cy + Math.sin(a) * 63;
                  const tickInX = c.cx + Math.cos(a) * (num % 3 === 0 ? 57 : 59);
                  const tickInY = cy + Math.sin(a) * (num % 3 === 0 ? 57 : 59);
                  return (
                    <g key={num}>
                      <line x1={tickInX} y1={tickInY} x2={tickOutX} y2={tickOutY} stroke={strokeMain} strokeWidth={num % 3 === 0 ? 2 : 1} />
                      <text
                        x={tx}
                        y={ty}
                        textAnchor="middle"
                        fontSize={num % 3 === 0 ? '11' : '9.5'}
                        fontWeight={num % 3 === 0 ? 'bold' : 'normal'}
                        fill={strokeMain}
                      >
                        {num}
                      </text>
                    </g>
                  );
                })}
                {/* Jarum panjang (menit) */}
                <line x1={c.cx} y1={cy} x2={mx} y2={my} stroke={accent2} strokeWidth="3" strokeLinecap="round" />
                {/* Jarum pendek (jam) */}
                <line x1={c.cx} y1={cy} x2={hx} y2={hy} stroke={strokeMain} strokeWidth="5" strokeLinecap="round" />
                <circle cx={c.cx} cy={cy} r="4.5" fill={strokeMain} />
                <text x={c.cx} y="168" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>
                  {c.label}
                </text>
                <text x={c.cx} y="185" textAnchor="middle" fontSize="11" fill={strokeMain}>
                  {c.sub}
                </text>
              </g>
            );
          })}
        </svg>
        {judul && (
          <figcaption className={captionClass}>
            {judul} (Jarum pendek = jam, jarum panjang = menit · Diagram SVG presisi)
          </figcaption>
        )}
      </figure>
    );
  }

  if (jenis === 'nilaiTempat') {
    const renderNumberBlocks = (tens: number, ones: number, startX: number, label: string) => {
      const rodW = 14;
      const cellH = 10;
      const baseY = 128;
      return (
        <g>
          {/* Batang puluhan */}
          {Array.from({ length: tens }).map((_, tIdx) => {
            const rx = startX + tIdx * 20;
            return (
              <g key={`t-${tIdx}`}>
                {Array.from({ length: 10 }).map((__, cIdx) => (
                  <rect
                    key={cIdx}
                    x={rx}
                    y={baseY - (cIdx + 1) * cellH}
                    width={rodW}
                    height={cellH}
                    fill={accent3}
                    fillOpacity={isPrint ? '0.35' : '0.85'}
                    stroke={strokeMain}
                    strokeWidth="1"
                  />
                ))}
              </g>
            );
          })}
          {/* Kubus satuan */}
          {Array.from({ length: ones }).map((_, oIdx) => {
            const ox = startX + tens * 20 + 18 + (oIdx % 2) * 18;
            const oy = baseY - (Math.floor(oIdx / 2) + 1) * 14;
            return (
              <rect
                key={`o-${oIdx}`}
                x={ox}
                y={oy}
                width="13"
                height="12"
                fill={accent}
                fillOpacity={isPrint ? '0.55' : '0.85'}
                stroke={strokeMain}
                strokeWidth="1.2"
              />
            );
          })}
          <text x={startX + (tens * 20 + 46) / 2} y="152" textAnchor="middle" fontWeight="bold" fontSize="14" fill={strokeMain}>
            {label}
          </text>
          <text x={startX + (tens * 20 + 46) / 2} y="169" textAnchor="middle" fontSize="11" fill={strokeMain}>
            {tens} puluhan ({tens * 10}) + {ones} satuan ({ones})
          </text>
        </g>
      );
    };

    return (
      <figure className={frameClass}>
        <svg
          viewBox="0 0 600 185"
          className="w-full max-w-2xl mx-auto h-auto"
          role="img"
          aria-label="Diagram balok puluhan dan kubus satuan untuk bilangan 34 dan 52"
        >
          <text x="145" y="18" textAnchor="middle" fontWeight="bold" fontSize="12" fill={strokeMain}>
            CONTOH 1: BILANGAN 34
          </text>
          {renderNumberBlocks(3, 4, 85, '34 = 30 + 4')}

          <line x1="290" y1="14" x2="290" y2="172" stroke="#9ca3af" strokeDasharray="4 4" />

          <text x="445" y="18" textAnchor="middle" fontWeight="bold" fontSize="12" fill={strokeMain}>
            CONTOH 2: BILANGAN 52
          </text>
          {renderNumberBlocks(5, 2, 365, '52 = 50 + 2')}
        </svg>
        {judul && (
          <figcaption className={captionClass}>
            {judul} (1 batang = 10 kubus / 1 puluhan · 1 kotak kecil = 1 satuan)
          </figcaption>
        )}
      </figure>
    );
  }

  if (jenis === 'diagram') {
    return (
      <figure className={frameClass}>
        <svg
          viewBox="0 0 620 205"
          className="w-full max-w-2xl mx-auto h-auto"
          role="img"
          aria-label="Perbandingan Diagram Turus dan Diagram Gambar untuk data buah kesukaan siswa kelas 2"
        >
          {/* Kiri: Diagram Turus */}
          <text x="150" y="18" textAnchor="middle" fontWeight="bold" fontSize="12" fill={strokeMain}>
            CONTOH 1: DIAGRAM TURUS
          </text>
          <rect x="20" y="28" width="260" height="150" fill="#ffffff" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="20" y1="54" x2="280" y2="54" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="115" y1="28" x2="115" y2="178" stroke={strokeMain} strokeWidth="1.2" />
          <line x1="225" y1="28" x2="225" y2="178" stroke={strokeMain} strokeWidth="1.2" />
          <text x="67" y="45" textAnchor="middle" fontWeight="bold" fontSize="10.5" fill={strokeMain}>Buah</text>
          <text x="170" y="45" textAnchor="middle" fontWeight="bold" fontSize="10.5" fill={strokeMain}>Turus</text>
          <text x="252" y="45" textAnchor="middle" fontWeight="bold" fontSize="10.5" fill={strokeMain}>Banyak</text>

          {/* Baris 1: Mangga = 6 */}
          <line x1="20" y1="95" x2="280" y2="95" stroke={strokeMain} strokeWidth="1" />
          <text x="67" y="79" textAnchor="middle" fontSize="11" fill={strokeMain}>Mangga</text>
          <g stroke={accent} strokeWidth="2" strokeLinecap="round">
            <line x1="130" y1="65" x2="130" y2="85" />
            <line x1="137" y1="65" x2="137" y2="85" />
            <line x1="144" y1="65" x2="144" y2="85" />
            <line x1="151" y1="65" x2="151" y2="85" />
            <line x1="126" y1="81" x2="155" y2="69" />
            <line x1="167" y1="65" x2="167" y2="85" />
          </g>
          <text x="252" y="79" textAnchor="middle" fontWeight="bold" fontSize="11" fill={strokeMain}>6</text>

          {/* Baris 2: Pisang = 5 */}
          <line x1="20" y1="136" x2="280" y2="136" stroke={strokeMain} strokeWidth="1" />
          <text x="67" y="120" textAnchor="middle" fontSize="11" fill={strokeMain}>Pisang</text>
          <g stroke={accent3} strokeWidth="2" strokeLinecap="round">
            <line x1="130" y1="106" x2="130" y2="126" />
            <line x1="137" y1="106" x2="137" y2="126" />
            <line x1="144" y1="106" x2="144" y2="126" />
            <line x1="151" y1="106" x2="151" y2="126" />
            <line x1="126" y1="122" x2="155" y2="110" />
          </g>
          <text x="252" y="120" textAnchor="middle" fontWeight="bold" fontSize="11" fill={strokeMain}>5</text>

          {/* Baris 3: Jeruk = 4 */}
          <text x="67" y="161" textAnchor="middle" fontSize="11" fill={strokeMain}>Jeruk</text>
          <g stroke={accent2} strokeWidth="2" strokeLinecap="round">
            <line x1="130" y1="147" x2="130" y2="167" />
            <line x1="137" y1="147" x2="137" y2="167" />
            <line x1="144" y1="147" x2="144" y2="167" />
            <line x1="151" y1="147" x2="151" y2="167" />
          </g>
          <text x="252" y="161" textAnchor="middle" fontWeight="bold" fontSize="11" fill={strokeMain}>4</text>

          <line x1="305" y1="14" x2="305" y2="190" stroke="#9ca3af" strokeDasharray="4 4" />

          {/* Kanan: Diagram Gambar */}
          <text x="462" y="18" textAnchor="middle" fontWeight="bold" fontSize="12" fill={strokeMain}>
            CONTOH 2: DIAGRAM GAMBAR
          </text>
          <rect x="325" y="28" width="275" height="150" fill="#ffffff" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="325" y1="54" x2="600" y2="54" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="415" y1="28" x2="415" y2="178" stroke={strokeMain} strokeWidth="1.2" />
          <text x="370" y="45" textAnchor="middle" fontWeight="bold" fontSize="10.5" fill={strokeMain}>Hobi</text>
          <text x="507" y="45" textAnchor="middle" fontWeight="bold" fontSize="10.5" fill={strokeMain}>Banyak Siswa (1 ★ = 1 anak)</text>

          <line x1="325" y1="95" x2="600" y2="95" stroke={strokeMain} strokeWidth="1" />
          <text x="370" y="79" textAnchor="middle" fontSize="11" fill={strokeMain}>Membaca</text>
          {[0, 1, 2, 3, 4].map((idx) => (
            <circle key={idx} cx={435 + idx * 24} cy={75} r="8" fill={accent} fillOpacity={isPrint ? '0.45' : '0.85'} stroke={strokeMain} strokeWidth="1.2" />
          ))}

          <line x1="325" y1="136" x2="600" y2="136" stroke={strokeMain} strokeWidth="1" />
          <text x="370" y="120" textAnchor="middle" fontSize="11" fill={strokeMain}>Sepak Bola</text>
          {[0, 1, 2, 3].map((idx) => (
            <circle key={idx} cx={435 + idx * 24} cy={116} r="8" fill={accent2} fillOpacity={isPrint ? '0.45' : '0.85'} stroke={strokeMain} strokeWidth="1.2" />
          ))}

          <text x="370" y="161" textAnchor="middle" fontSize="11" fill={strokeMain}>Menari</text>
          {[0, 1].map((idx) => (
            <circle key={idx} cx={435 + idx * 24} cy={157} r="8" fill={accent3} fillOpacity={isPrint ? '0.45' : '0.85'} stroke={strokeMain} strokeWidth="1.2" />
          ))}
        </svg>
        {judul && (
          <figcaption className={captionClass}>
            {judul} (1 ikat turus = 5 data · Diagram SVG presisi)
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
}
