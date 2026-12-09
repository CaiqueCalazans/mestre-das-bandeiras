import React from 'react';

interface StarProps {
  cx: number;
  cy: number;
  r: number;
  fill?: string;
}

const StarPolygon: React.FC<StarProps> = ({ cx, cy, r, fill = '#FFFFFF' }) => {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.382;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return <polygon points={points.join(' ')} fill={fill} />;
};

interface BrazilStateFlagSVGProps {
  uf: string;
}

const BrazilStateFlagSVG: React.FC<BrazilStateFlagSVGProps> = ({ uf }) => {
  const code = uf.toUpperCase();

  const renderFlagContent = () => {
    switch (code) {
      case 'AC':
        return (
          <>
            <polygon points="0,0 300,0 0,200" fill="#FFDF00" />
            <polygon points="300,0 300,200 0,200" fill="#009B3A" />
            <StarPolygon cx={52} cy={45} r={24} fill="#DC2626" />
          </>
        );
      case 'AL':
        return (
          <>
            <rect x="0" y="0" width="100" height="200" fill="#DC2626" />
            <rect x="100" y="0" width="100" height="200" fill="#FFFFFF" />
            <rect x="200" y="0" width="100" height="200" fill="#0038A8" />
            <g transform="translate(150, 100)">
              <path d="M-26,-30 H26 V8 C26,30 0,44 0,44 C0,44 -26,30 -26,8 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />
              <rect x="-18" y="-22" width="16" height="16" fill="#DC2626" />
              <rect x="2" y="-22" width="16" height="16" fill="#0038A8" />
              <path d="M-16,4 H16 V14 C16,24 0,32 0,32 C0,32 -16,24 -16,14 Z" fill="#009B3A" />
              <StarPolygon cx={0} cy={-38} r={9} fill="#FBBF24" />
            </g>
          </>
        );
      case 'AP':
        return (
          <>
            <rect x="0" y="0" width="300" height="66.7" fill="#009B3A" />
            <rect x="0" y="66.7" width="300" height="66.7" fill="#FFDF00" />
            <rect x="0" y="133.4" width="300" height="66.6" fill="#0038A8" />
            <rect x="0" y="61" width="300" height="5.7" fill="#FFFFFF" />
            <rect x="0" y="133.4" width="300" height="5.7" fill="#FFFFFF" />
            <polygon points="0,0 100,100 0,200" fill="#111827" />
            <polygon points="0,10 90,100 0,190" fill="#0038A8" />
            <polygon points="0,20 80,100 0,180" fill="#009B3A" />
            <g transform="translate(36, 100)" stroke="#FFFFFF" strokeWidth="3.5" fill="none">
              <path d="M-16,-18 H12 V-6 H0 V6 H12 V18 H-16" />
              <circle cx="-4" cy="0" r="3" fill="#FFFFFF" />
            </g>
          </>
        );
      case 'AM':
        return (
          <>
            <rect x="0" y="0" width="300" height="66.7" fill="#FFFFFF" />
            <rect x="0" y="66.7" width="300" height="66.7" fill="#DC2626" />
            <rect x="0" y="133.4" width="300" height="66.6" fill="#FFFFFF" />
            <rect x="0" y="0" width="120" height="66.7" fill="#0038A8" />
            <StarPolygon cx={60} cy={33} r={11} />
            {[15, 30, 45, 75, 90, 105].map((x, idx) => (
              <React.Fragment key={x}>
                <StarPolygon cx={x} cy={14} r={3.5} />
                <StarPolygon cx={x} cy={52} r={3.5} />
                {idx % 2 === 0 && <StarPolygon cx={x} cy={33} r={3.2} />}
              </React.Fragment>
            ))}
          </>
        );
      case 'BA':
        return (
          <>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="0" y={i * 50} width="300" height="50" fill={i % 2 === 0 ? '#FFFFFF' : '#DC2626'} />
            ))}
            <rect x="0" y="0" width="125" height="100" fill="#0038A8" />
            <polygon points="62.5,14 22,86 103,86" fill="#FFFFFF" />
          </>
        );
      case 'CE':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#009B3A" />
            <polygon points="150,24 276,100 150,176 24,100" fill="#FFDF00" />
            <g transform="translate(150, 100)">
              <path d="M-28,-30 H28 V8 C28,32 0,46 0,46 C0,46 -28,32 -28,8 Z" fill="#FFFFFF" stroke="#009B3A" strokeWidth="3" />
              <path d="M-23,-25 H23 V6 C23,25 0,38 0,38 C0,38 -23,25 -23,6 Z" fill="#38BDF8" />
              <path d="M-23,12 Q0,6 23,12 V16 C18,28 0,38 0,38 C0,38 -18,28 -23,16 Z" fill="#0284C7" />
              <polygon points="-2,14 14,14 4,-14" fill="#FFFFFF" />
              <circle cx="-12" cy="-12" r="5" fill="#FBBF24" />
            </g>
          </>
        );
      case 'DF':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#FFFFFF" />
            <rect x="85" y="35" width="130" height="130" fill="#009B3A" />
            {/* Cruz de Brasília em amarelo */}
            <polygon points="150,52 162,90 150,100 138,90" fill="#FFDF00" />
            <polygon points="150,148 162,110 150,100 138,110" fill="#FFDF00" />
            <polygon points="102,100 140,88 150,100 140,112" fill="#FFDF00" />
            <polygon points="198,100 160,88 150,100 160,112" fill="#FFDF00" />
          </>
        );
      case 'ES':
        return (
          <>
            <rect x="0" y="0" width="300" height="66.7" fill="#38BDF8" />
            <rect x="0" y="66.7" width="300" height="66.7" fill="#FFFFFF" />
            <rect x="0" y="133.4" width="300" height="66.6" fill="#F472B6" />
            <text x="150" y="106" textAnchor="middle" fill="#1D4ED8" fontSize="18" fontWeight="800" fontFamily="sans-serif" letterSpacing="1">
              TRABALHA E CONFIA
            </text>
          </>
        );
      case 'GO':
        return (
          <>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x="0" y={i * 25} width="300" height="25" fill={i % 2 === 0 ? '#009B3A' : '#FFDF00'} />
            ))}
            <rect x="0" y="0" width="125" height="100" fill="#0038A8" />
            <StarPolygon cx={62.5} cy={22} r={8} />
            <StarPolygon cx={62.5} cy={78} r={8} />
            <StarPolygon cx={36} cy={46} r={8} />
            <StarPolygon cx={89} cy={46} r={8} />
            <StarPolygon cx={73} cy={60} r={5.5} />
          </>
        );
      case 'MA':
        return (
          <>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const colors = ['#DC2626', '#FFFFFF', '#111827'];
              return <rect key={i} x="0" y={i * (200 / 9)} width="300" height={200 / 9 + 0.5} fill={colors[i % 3]} />;
            })}
            <rect x="0" y="0" width="111" height={200 * (5 / 9)} fill="#0038A8" />
            <StarPolygon cx={55.5} cy={55.5} r={24} />
          </>
        );
      case 'MT':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#0038A8" />
            <polygon points="150,24 276,100 150,176 24,100" fill="#FFFFFF" />
            <circle cx="150" cy="100" r="44" fill="#009B3A" />
            <StarPolygon cx={150} cy={100} r={28} fill="#FFDF00" />
          </>
        );
      case 'MS':
        return (
          <>
            <polygon points="0,0 240,0 0,160" fill="#009B3A" />
            <polygon points="240,0 300,0 300,40 60,200 0,200 0,160" fill="#FFFFFF" />
            <polygon points="300,40 300,200 60,200" fill="#38BDF8" />
            <StarPolygon cx={238} cy={145} r={24} fill="#FFDF00" />
          </>
        );
      case 'MG':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#FFFFFF" />
            <polygon points="150,48 92,148 208,148" fill="#DC2626" />
            <text x="150" y="34" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="serif">
              LIBERTAS QUÆ SERA TAMEN
            </text>
          </>
        );
      case 'PA':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#DC2626" />
            <polygon points="0,0 45,0 300,170 300,200 255,200 0,30" fill="#FFFFFF" />
            <StarPolygon cx={150} cy={100} r={24} fill="#0038A8" />
          </>
        );
      case 'PB':
        return (
          <>
            <rect x="0" y="0" width="100" height="200" fill="#111827" />
            <rect x="100" y="0" width="200" height="200" fill="#DC2626" />
            <text x="200" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="42" fontWeight="900" fontFamily="sans-serif" letterSpacing="4">
              NEGO
            </text>
          </>
        );
      case 'PR':
        return (
          <>
            <rect x="0" y="0" width="300" height="200" fill="#009B3A" />
            <polygon points="0,0 55,0 300,164 300,200 245,200 0,36" fill="#FFFFFF" />
            <circle cx="150" cy="100" r="46" fill="#0038A8" />
            <path d="M104,96 Q150,82 196,104" stroke="#FFFFFF" strokeWidth="9" fill="none" />
            <StarPolygon cx={150} cy={72} r={4.5} />
            <StarPolygon cx={150} cy={126} r={4.5} />
            <StarPolygon cx={126} cy={104} r={4.5} />
            <StarPolygon cx={174} cy={104} r={4.5} />
            <StarPolygon cx={161} cy={116} r={3.5} />
          </>
        );
      case 'PE':
        return (
          <>
            <rect x="0" y="0" width="300" height="128" fill="#0284C7" />
            <rect x="0" y="128" width="300" height="72" fill="#FFFFFF" />
            <path d="M88,128 A62,62 0 0,1 212,128" stroke="#DC2626" strokeWidth="14" fill="none" />
            <path d="M100,128 A50,50 0 0,1 200,128" stroke="#FFDF00" strokeWidth="12" fill="none" />
            <path d="M112,128 A38,38 0 0,1 188,128" stroke="#009B3A" strokeWidth="12" fill="none" />
            <StarPolygon cx={150} cy={40} r={14} fill="#FFDF00" />
            <circle cx="150" cy="112" r="14" fill="#FFDF00" />
            <rect x="145" y="142" width="10" height="44" fill="#DC2626" />
            <rect x="132" y="154" width="36" height="10" fill="#DC2626" />
          </>
        );
      case 'PI':
        return (
          <>
            {[...Array(13)].map((_, i) => (
              <rect key={i} x="0" y={i * (200 / 13)} width="300" height={200 / 13 + 0.5} fill={i % 2 === 0 ? '#009B3A' : '#FFDF00'} />
            ))}
            <rect x="0" y="0" width="115" height={200 * (5 / 13)} fill="#0038A8" />
            <StarPolygon cx={57.5} cy={38} r={22} />
          </>
        );
      case 'RJ':
        return (
          <>
            <rect x="0" y="0" width="150" height="100" fill="#FFFFFF" />
            <rect x="150" y="0" width="150" height="100" fill="#38BDF8" />
            <rect x="0" y="100" width="150" height="100" fill="#38BDF8" />
            <rect x="150" y="100" width="150" height="100" fill="#FFFFFF" />
            <g transform="translate(150, 100)">
              <ellipse cx="0" cy="0" rx="22" ry="28" fill="#0284C7" stroke="#FBBF24" strokeWidth="3.5" />
              <path d="M-16,10 L-5,-12 L6,4 L14,-10 L18,10 Z" fill="#009B3A" />
              <StarPolygon cx={0} cy={-35} r={8} fill="#FBBF24" />
            </g>
          </>
        );
      case 'RN':
        return (
          <>
            <rect x="0" y="0" width="300" height="100" fill="#009B3A" />
            <rect x="0" y="100" width="300" height="100" fill="#FFFFFF" />
            <g transform="translate(150, 100)">
              <path d="M-28,-28 H28 V8 C28,28 0,40 0,40 C0,40 -28,28 -28,8 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />
              <path d="M-22,-22 H22 V4 C22,20 0,31 0,31 C0,31 -22,20 -22,4 Z" fill="#38BDF8" />
              <path d="M-22,12 H22 V16 C16,25 0,31 0,31 C0,31 -16,25 -22,16 Z" fill="#0284C7" />
              <StarPolygon cx={0} cy={-34} r={7} fill="#FFFFFF" />
            </g>
          </>
        );
      case 'RS':
        return (
          <>
            <polygon points="0,0 240,0 0,160" fill="#009B3A" />
            <polygon points="240,0 300,0 300,40 60,200 0,200 0,160" fill="#DC2626" />
            <polygon points="300,40 300,200 60,200" fill="#FFDF00" />
            <g transform="translate(150, 100)">
              <ellipse cx="0" cy="0" rx="22" ry="28" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
              <rect x="-15" y="-15" width="30" height="30" fill="#0284C7" />
              <path d="M-10,12 L10,-12 M-10,-12 L10,12" stroke="#FBBF24" strokeWidth="3.5" />
              <circle cx="0" cy="-3" r="6" fill="#DC2626" />
            </g>
          </>
        );
      case 'RO':
        return (
          <>
            <rect x="0" y="0" width="300" height="100" fill="#0038A8" />
            <polygon points="0,100 150,200 0,200" fill="#009B3A" />
            <polygon points="300,100 150,200 300,200" fill="#009B3A" />
            <polygon points="0,100 150,200 300,100" fill="#FFDF00" />
            <polygon points="150,35 162,72 200,72 170,94 182,130 150,108 118,130 130,94 100,72 138,72" fill="#FFFFFF" />
          </>
        );
      case 'RR':
        return (
          <>
            <polygon points="0,0 220,0 0,150" fill="#38BDF8" />
            <polygon points="220,0 300,0 300,200 0,200 0,150" fill="#FFFFFF" />
            <polygon points="300,55 300,200 85,200" fill="#009B3A" />
            <rect x="0" y="132" width="300" height="10" fill="#DC2626" />
            <StarPolygon cx={150} cy={92} r={24} fill="#FFDF00" />
          </>
        );
      case 'SC':
        return (
          <>
            <rect x="0" y="0" width="300" height="66.7" fill="#DC2626" />
            <rect x="0" y="66.7" width="300" height="66.7" fill="#FFFFFF" />
            <rect x="0" y="133.4" width="300" height="66.6" fill="#DC2626" />
            <polygon points="150,42 225,100 150,158 75,100" fill="#22C55E" />
            <g transform="translate(150, 100)">
              <path d="M-20,-22 H20 V6 C20,22 0,34 0,34 C0,34 -20,22 -20,6 Z" fill="#FFFFFF" stroke="#FBBF24" strokeWidth="3" />
              <circle cx="0" cy="-2" r="9" fill="#0284C7" />
              <StarPolygon cx={0} cy={-26} r={7} fill="#FBBF24" />
            </g>
          </>
        );
      case 'SP':
        return (
          <>
            {[...Array(13)].map((_, i) => (
              <rect key={i} x="0" y={i * (200 / 13)} width="300" height={200 / 13 + 0.5} fill={i % 2 === 0 ? '#111827' : '#FFFFFF'} />
            ))}
            <rect x="0" y="0" width="120" height={200 * (5 / 13)} fill="#DC2626" />
            <circle cx="60" cy={100 * (5 / 13)} r="24" fill="#FFFFFF" />
            <path d="M46,38 Q60,26 74,38 L66,52 L54,52 Z" fill="#0038A8" />
            <StarPolygon cx={22} cy={14} r={5} fill="#FFDF00" />
            <StarPolygon cx={98} cy={14} r={5} fill="#FFDF00" />
            <StarPolygon cx={22} cy={62} r={5} fill="#FFDF00" />
            <StarPolygon cx={98} cy={62} r={5} fill="#FFDF00" />
          </>
        );
      case 'SE':
        return (
          <>
            <rect x="0" y="0" width="300" height="50" fill="#009B3A" />
            <rect x="0" y="50" width="300" height="50" fill="#FFDF00" />
            <rect x="0" y="100" width="300" height="50" fill="#009B3A" />
            <rect x="0" y="150" width="300" height="50" fill="#FFDF00" />
            <rect x="0" y="0" width="120" height="100" fill="#0038A8" />
            <StarPolygon cx={30} cy={25} r={10} />
            <StarPolygon cx={90} cy={25} r={10} />
            <StarPolygon cx={60} cy={50} r={10} />
            <StarPolygon cx={30} cy={75} r={10} />
            <StarPolygon cx={90} cy={75} r={10} />
          </>
        );
      case 'TO':
        return (
          <>
            <polygon points="0,0 240,0 0,160" fill="#0038A8" />
            <polygon points="240,0 300,0 300,40 60,200 0,200 0,160" fill="#FFFFFF" />
            <polygon points="300,40 300,200 60,200" fill="#FFDF00" />
            <g transform="translate(150, 100)">
              <circle cx="0" cy="0" r="18" fill="#FFDF00" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <polygon
                  key={deg}
                  points="-4,-22 0,-36 4,-22"
                  fill="#FFDF00"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </>
        );
      default:
        return <rect x="0" y="0" width="300" height="200" fill="#1E293B" />;
    }
  };

  return (
    <svg
      viewBox="0 0 300 200"
      className="max-w-full max-h-full aspect-[3/2] rounded-md shadow-[0_10px_22px_rgba(0,0,0,0.45)] overflow-hidden select-none border border-slate-700/40"
      role="img"
      aria-label={`Bandeira estadual de ${code}`}
    >
      {renderFlagContent()}
    </svg>
  );
};

export default BrazilStateFlagSVG;
