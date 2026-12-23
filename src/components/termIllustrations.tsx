import React from 'react';
import { TermItem } from '../types/bookbinding';

export type CoreIllustrationCategory =
  | 'Anatomy'
  | 'Sewing'
  | 'Adhesives'
  | 'Pathology'
  | 'Historical Styles';

/**
 * Shared SVG definitions for clean archival drafting plates:
 * fine diagonal hatching, gauze/mull weave, and crisp technical arrowheads.
 */
export const TechnicalSvgDefs: React.FC = () => (
  <defs>
    <pattern
      id="ti-hatch"
      width="5"
      height="5"
      patternTransform="rotate(42 0 0)"
      patternUnits="userSpaceOnUse"
    >
      <line
        x1="0"
        y1="0"
        x2="0"
        y2="5"
        stroke="var(--ink-muted)"
        strokeWidth="0.55"
        strokeOpacity="0.38"
      />
    </pattern>
    <pattern
      id="ti-mull"
      width="5"
      height="5"
      patternUnits="userSpaceOnUse"
    >
      <path
        d="M 5 0 L 0 0 0 5"
        fill="none"
        stroke="var(--ink-muted)"
        strokeWidth="0.5"
        strokeOpacity="0.55"
      />
    </pattern>
    <pattern
      id="ti-accent-hatch"
      width="5"
      height="5"
      patternTransform="rotate(-38 0 0)"
      patternUnits="userSpaceOnUse"
    >
      <line
        x1="0"
        y1="0"
        x2="0"
        y2="5"
        stroke="var(--accent)"
        strokeWidth="0.55"
        strokeOpacity="0.45"
      />
    </pattern>
    <marker
      id="ti-arrow"
      viewBox="0 0 8 8"
      refX="6.5"
      refY="4"
      markerWidth="4.5"
      markerHeight="4.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent)" />
    </marker>
    <marker
      id="ti-arrow-ink"
      viewBox="0 0 8 8"
      refX="6.5"
      refY="4"
      markerWidth="4.2"
      markerHeight="4.2"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--ink)" />
    </marker>
  </defs>
);

/** Reusable minimalist leader line with terminal dot marker (inspired by museum anatomy plates). */
const Leader: React.FC<{
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  label: string;
  align?: 'start' | 'end' | 'middle';
  accent?: boolean;
}> = ({ x1, y1, x2, y2, label, align = 'start', accent = false }) => {
  const color = accent ? 'var(--accent)' : 'var(--ink-muted)';
  const textColor = accent ? 'var(--accent)' : 'var(--ink)';
  const nx2 = Number(x2);
  const ny2 = Number(y2);
  const tx = align === 'end' ? nx2 - 4 : align === 'start' ? nx2 + 4 : nx2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth="0.7"
      />
      <circle cx={x1} cy={y1} r="1.8" fill={color} />
      <text
        x={tx}
        y={ny2 + 2.5}
        fontSize="6.8"
        textAnchor={align}
        fill={textColor}
        fontFamily="var(--font-mono)"
        letterSpacing="0.02em"
      >
        {label}
      </text>
    </g>
  );
};

/** Helper to map any term ID / diagramType to its primary minimalist SVG category. */
export function getCoreIllustrationCategory(term: Pick<TermItem, 'group' | 'diagramType'>): CoreIllustrationCategory {
  if (
    ['foxing', 'red_rot', 'cockling', 'acid_decay', 'worm_holes'].includes(term.diagramType) ||
    term.group === 7
  ) {
    return 'Pathology';
  }
  if (
    ['wheat_paste', 'gelatin', 'pva', 'mull', 'vellum', 'leather', 'reversibility', 'paste_washing'].includes(
      term.diagramType
    ) ||
    term.group === 6
  ) {
    return 'Adhesives';
  }
  if (
    [
      'case_binding',
      'coptic',
      'long_stitch',
      'medieval_limp',
      'split_board',
      'bradel',
      'perfect_binding',
      'mechanical',
      'adhesive_vs_non',
      'press_categories',
    ].includes(term.diagramType) ||
    term.group === 8
  ) {
    return 'Historical Styles';
  }
  if (
    [
      'kettle_stitch',
      'pamphlet_stitch',
      'stab_binding',
      'cords_tapes',
      'rounding_backing',
      'hollow_back',
      'tight_back',
      'springback',
      'lacing_in',
      'slot',
      'sewing_frame',
      'cutting_plough',
      'press',
      'band_nippers',
      'bone_folder',
      'paring',
      'mitring',
      'rebacking',
      'inborden',
    ].includes(term.diagramType) ||
    term.group === 2 ||
    term.group === 3 ||
    term.group === 5 ||
    term.group === 11
  ) {
    return 'Sewing';
  }
  return 'Anatomy';
}

/* -------------------------------------------------------------------------- */
/*  1. ANATOMY — Isometric & Cutaway Technical Diagrams                       */
/* -------------------------------------------------------------------------- */

const BookblockDiagram = () => (
  <g>
    {/* Stacked isometric bookblock */}
    <polygon points="94,48 190,26 232,54 136,76" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
    {/* Fore-edge parallel lines */}
    <polygon points="136,76 232,54 232,126 136,148" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
    {[0.18, 0.36, 0.54, 0.72, 0.88].map((t) => (
      <line
        key={t}
        x1={136 + 96 * t}
        y1={76 - 22 * t}
        x2={136 + 96 * t}
        y2={148 - 22 * t}
        stroke="var(--ink-muted)"
        strokeWidth="0.5"
        strokeOpacity="0.5"
      />
    ))}
    {/* Rounded spine signatures face */}
    <path
      d="M 94 48 C 82 62, 82 108, 94 122 L 136 148 L 136 76 Z"
      fill="var(--paper)"
      stroke="var(--ink)"
      strokeWidth="1"
    />
    {[10, 20, 30].map((d) => (
      <path
        key={d}
        d={`M ${94 + d} ${48 + d * 0.65} C ${83 + d} ${62 + d * 0.65}, ${83 + d} ${108 + d * 0.65}, ${94 + d} ${122 + d * 0.65}`}
        fill="none"
        stroke="var(--ink-muted)"
        strokeWidth="0.6"
      />
    ))}
    {/* Head & tail thin highlight */}
    <line x1="94" y1="48" x2="136" y2="76" stroke="var(--accent)" strokeWidth="1.3" />
    <Leader x1="158" y1="42" x2="220" y2="28" label="HEAD / ĐẦU" align="start" />
    <Leader x1="210" y1="98" x2="246" y2="98" label="FORE-EDGE" align="start" />
    <Leader x1="100" y1="96" x2="66" y2="96" label="SPINE" align="end" accent />
    <Leader x1="136" y1="146" x2="88" y2="156" label="TAIL / CHÂN" align="end" />
  </g>
);

const SignatureDiagram = () => (
  <g>
    {/* Exploded nested folded sheets (signature) */}
    {[0, 1, 2].map((i) => {
      const dx = i * 24;
      const dy = i * -6;
      return (
        <g key={i}>
          <path
            d={`M ${88 + dx} ${134 + dy} L ${88 + dx} ${56 + dy} L ${132 + dx} ${36 + dy} L ${132 + dx} ${114 + dy} Z`}
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="0.95"
          />
          <path
            d={`M ${88 + dx} ${56 + dy} L ${118 + dx} ${74 + dy} L ${118 + dx} ${152 + dy} L ${88 + dx} ${134 + dy} Z`}
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="0.95"
          />
          <line
            x1={88 + dx}
            y1={56 + dy}
            x2={88 + dx}
            y2={134 + dy}
            stroke="var(--accent)"
            strokeWidth="1.2"
          />
        </g>
      );
    })}
    {/* Center fold sewing station ticks */}
    {[72, 95, 118].map((y) => (
      <circle key={y} cx="88" cy={y} r="1.7" fill="var(--accent)" />
    ))}
    <Leader x1="88" y1="95" x2="62" y2="95" label="FOLD / GÁY" align="end" accent />
    <Leader x1="166" y1="42" x2="218" y2="42" label="4–8 TỜ LỒNG" align="start" />
    <Leader x1="158" y1="138" x2="216" y2="146" label="16–32 TRANG" align="start" />
  </g>
);

const EndpaperDiagram = () => (
  <g>
    {/* Half-open front board cutaway (inspired by attached Half-Leather reference) */}
    <polygon points="82,42 150,28 150,144 82,158" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.15" />
    {/* Leather corner triangles */}
    <polygon points="82,42 104,37 82,62" fill="var(--accent)" fillOpacity="0.28" stroke="var(--ink)" strokeWidth="0.8" />
    <polygon points="82,158 104,153 82,138" fill="var(--accent)" fillOpacity="0.28" stroke="var(--ink)" strokeWidth="0.8" />
    {/* Attached sewing tapes under paste-down */}
    {[62, 92, 122].map((y) => (
      <rect key={y} x="132" y={y} width="18" height="5" fill="var(--bronze)" fillOpacity="0.45" stroke="var(--ink)" strokeWidth="0.6" />
    ))}
    {/* Paste-down half (shaded cutaway) */}
    <polygon points="90,82 149,70 149,138 90,150" fill="url(#ti-hatch)" stroke="var(--ink)" strokeWidth="0.9" />
    {/* Textblock standing beside hinge */}
    <polygon points="150,28 216,52 216,158 150,144" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.05" />
    <polygon points="216,52 232,46 232,152 216,158" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="0.85" />
    {/* Flyleaf half */}
    <polygon points="150,70 208,90 208,150 150,138" fill="var(--paper)" fillOpacity="0.92" stroke="var(--accent)" strokeWidth="1.1" />
    {/* Inner hinge crease */}
    <line x1="150" y1="28" x2="150" y2="144" stroke="var(--accent)" strokeWidth="1.6" />
    <text x="119" y="114" fontSize="6.5" textAnchor="middle" fill="var(--ink)" fontFamily="var(--font-mono)">PASTE-DOWN</text>
    <text x="179" y="118" fontSize="6.5" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">FLYLEAF</text>
    <Leader x1="138" y1="64" x2="62" y2="62" label="TAPES" align="end" />
    <Leader x1="150" y1="36" x2="210" y2="26" label="INNER HINGE" align="start" accent />
    <Leader x1="100" y1="150" x2="62" y2="146" label="BOARD" align="end" />
  </g>
);

const EndbandHeadcapDiagram: React.FC<{ isHeadcap?: boolean }> = ({ isHeadcap }) => (
  <g>
    {/* Top crown cross-section of spine */}
    <path d="M 88 148 L 88 62 Q 160 32 232 62 L 232 148" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.1" />
    <path d="M 104 148 L 104 76 Q 160 52 216 76 L 216 148" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.9" />
    {/* Parallel page leaves beneath */}
    {[118, 132, 146, 160, 174, 188, 202].map((x) => (
      <line key={x} x1={x} y1="74" x2={x} y2="148" stroke="var(--rule)" strokeWidth="0.7" />
    ))}
    {/* Endband silk core */}
    <path d="M 106 69 Q 160 47 214 69" fill="none" stroke="var(--bronze)" strokeWidth="7.5" strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
      const x = 114 + i * 10;
      const yo = Math.sin((i / 9) * Math.PI) * -9;
      return (
        <line
          key={i}
          x1={x}
          y1={65 + yo}
          x2={x + 5}
          y2={74 + yo}
          stroke={i % 2 === 0 ? 'var(--accent)' : 'var(--surface)'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      );
    })}
    {/* Head-cap turned leather arch */}
    <path
      d="M 88 62 Q 160 22 232 62"
      fill="none"
      stroke="var(--accent)"
      strokeWidth={isHeadcap ? '3.2' : '1.3'}
      strokeDasharray={isHeadcap ? undefined : '4 2.5'}
    />
    <Leader
      x1="160"
      y1="38"
      x2="230"
      y2="28"
      label={isHeadcap ? 'HEAD-CAP (DA GẬP)' : 'LỚP DA TRÙM'}
      align="start"
      accent={isHeadcap}
    />
    <Leader
      x1="178"
      y1="59"
      x2="236"
      y2="54"
      label="END-BAND / LÕI"
      align="start"
      accent={!isHeadcap}
    />
    <Leader x1="106" y1="112" x2="72" y2="112" label="BOARDS" align="end" />
  </g>
);

const EdgesDiagram = () => (
  <g>
    {/* Standing 3/4 book highlighting 3 edges */}
    <polygon points="104,48 164,26 208,46 148,68" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.2" />
    <polygon points="148,68 208,46 208,136 148,158" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.1" />
    <polygon points="104,48 148,68 148,158 104,138" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.1" />
    {/* Fore-edge fine hatching */}
    {[0.2, 0.4, 0.6, 0.8].map((t) => (
      <line
        key={t}
        x1={148 + 60 * t}
        y1={68 - 22 * t}
        x2={148 + 60 * t}
        y2={158 - 22 * t}
        stroke="var(--ink-muted)"
        strokeWidth="0.55"
        strokeOpacity="0.45"
      />
    ))}
    {/* Head / Fore / Foot highlights */}
    <line x1="148" y1="68" x2="208" y2="46" stroke="var(--accent)" strokeWidth="1.8" />
    <line x1="208" y1="46" x2="208" y2="136" stroke="var(--bronze)" strokeWidth="1.8" />
    <line x1="148" y1="158" x2="208" y2="136" stroke="var(--ink)" strokeWidth="1.6" />
    <Leader x1="162" y1="42" x2="96" y2="28" label="HEAD / TOP EDGE" align="end" accent />
    <Leader x1="208" y1="92" x2="232" y2="92" label="FORE-EDGE" align="start" />
    <Leader x1="184" y1="145" x2="232" y2="152" label="FOOT / TAIL" align="start" />
  </g>
);

const RaisedRibDiagram = () => (
  <g>
    {/* Inspired directly by the attached standing raised-bands leather spine illustration */}
    <polygon points="116,44 148,26 206,46 174,64" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
    {/* Front board with inlaid panel & leather corners */}
    <polygon points="150,62 206,42 206,136 150,156" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.15" />
    <polygon points="164,68 194,58 194,128 164,138" fill="var(--paper)" stroke="var(--bronze)" strokeWidth="0.8" />
    <polygon points="190,48 206,42 206,60" fill="var(--accent)" fillOpacity="0.3" stroke="var(--ink)" strokeWidth="0.7" />
    <polygon points="190,142 206,136 206,118" fill="var(--accent)" fillOpacity="0.3" stroke="var(--ink)" strokeWidth="0.7" />
    {/* Leather Spine */}
    <path d="M 116 44 L 150 62 L 150 156 L 116 138 Z" fill="var(--accent)" fillOpacity="0.2" stroke="var(--ink)" strokeWidth="1.2" />
    {/* 5 Raised Ribs / Bands */}
    {[66, 84, 102, 120, 136].map((y, idx) => (
      <g key={y}>
        <path
          d={`M 115 ${y} L 151 ${y + 18}`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d={`M 115 ${y} L 151 ${y + 18}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.1"
        />
        {idx === 0 && (
          <line x1="124" y1="62" x2="142" y2="71" stroke="var(--bronze)" strokeWidth="0.8" />
        )}
      </g>
    ))}
    <Leader x1="115" y1="84" x2="76" y2="74" label="RAISED RIB" align="end" accent />
    <Leader x1="132" y1="90" x2="76" y2="104" label="PANEL / TITLE" align="end" />
    <Leader x1="150" y1="138" x2="76" y2="140" label="HINGE" align="end" />
    <Leader x1="198" y1="50" x2="232" y2="42" label="CORNERS" align="start" />
    <Leader x1="184" y1="96" x2="232" y2="96" label="BOARD" align="start" />
  </g>
);

const HingeDiagram = () => (
  <g>
    {/* Close-up orthographic joint section (Board · French Groove · Spine Shoulder) */}
    <rect x="44" y="88" width="90" height="16" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.1" />
    <rect x="176" y="68" width="98" height="44" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.1" />
    {[76, 84, 92, 100, 106].map((y) => (
      <line key={y} x1="176" y1={y} x2="274" y2={y} stroke="var(--rule)" strokeWidth="0.65" />
    ))}
    {/* Mull / cloth spanning hinge */}
    <path d="M 88 86 L 138 86 L 160 112 L 176 112" fill="none" stroke="var(--bronze)" strokeWidth="3.2" strokeDasharray="4 2" />
    {/* Outer leather wrapping French groove */}
    <path d="M 44 106 L 136 106 C 148 106, 152 120, 168 120 L 204 120" fill="none" stroke="var(--accent)" strokeWidth="2.2" />
    {/* Groove dimension bracket */}
    <line x1="136" y1="62" x2="174" y2="62" stroke="var(--accent)" strokeWidth="0.8" markerStart="url(#ti-arrow)" markerEnd="url(#ti-arrow)" />
    <text x="155" y="55" fontSize="6.5" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">1/8″ GROOVE</text>
    <Leader x1="106" y1="86" x2="68" y2="48" label="MULL / GẠC" align="end" />
    <Leader x1="154" y1="120" x2="108" y2="148" label="HINGE / KHỚP" align="end" accent />
    <Leader x1="224" y1="112" x2="232" y2="146" label="SHOULDER" align="start" />
  </g>
);

/* -------------------------------------------------------------------------- */
/*  2. SEWING & STRUCTURE — Minimalist Stitch Paths & Cross-Sections          */
/* -------------------------------------------------------------------------- */

const KettleStitchDiagram = () => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const x = 86 + i * 40;
      return (
        <g key={i}>
          <rect x={x} y="30" width="26" height="122" rx="1.5" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
          {[48, 91, 134].map((y) => (
            <circle key={y} cx={x + 13} cy={y} r="2.2" fill="var(--ink)" />
          ))}
        </g>
      );
    })}
    {/* Kettle chain loops top & bottom */}
    <path
      d="M 99 48 C 119 26, 119 26, 139 48 C 159 26, 159 26, 179 48 C 199 26, 199 26, 219 48"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="1.9"
    />
    <path
      d="M 99 134 C 119 156, 119 156, 139 134 C 159 156, 159 156, 179 134 C 199 156, 199 156, 219 134"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="1.9"
    />
    <line x1="99" y1="91" x2="139" y2="91" stroke="var(--bronze)" strokeWidth="1.9" />
    <line x1="179" y1="91" x2="219" y2="91" stroke="var(--bronze)" strokeWidth="1.9" />
    <Leader x1="159" y1="33" x2="240" y2="26" label="KETTLE LOOP" align="start" accent />
    <Leader x1="119" y1="91" x2="62" y2="91" label="STATION" align="end" />
  </g>
);

const PamphletStitchDiagram = () => (
  <g>
    <rect x="74" y="28" width="172" height="126" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
    <line x1="160" y1="28" x2="160" y2="154" stroke="var(--rule)" strokeDasharray="3 2" strokeWidth="1" />
    {[48, 91, 134].map((y, idx) => (
      <g key={y}>
        <circle cx="160" cy={y} r="2.6" fill="var(--ink)" />
        <text x="150" y={y + 2.5} fontSize="6.5" textAnchor="end" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
          #{idx + 1}
        </text>
      </g>
    ))}
    {/* Inside thread line + center knot */}
    <line x1="160" y1="48" x2="160" y2="134" stroke="var(--accent)" strokeWidth="1.8" />
    <path d="M 160 48 C 176 70, 176 112, 160 134" fill="none" stroke="var(--accent)" strokeWidth="1" strokeDasharray="3 2" />
    <circle cx="160" cy="91" r="5" fill="none" stroke="var(--bronze)" strokeWidth="1.4" />
    <path d="M 160 91 L 194 78 M 160 91 L 194 104" stroke="var(--bronze)" strokeWidth="1.2" />
    <Leader x1="165" y1="91" x2="210" y2="91" label="THẮT NÚT GIỮA" align="start" accent />
    <Leader x1="160" y1="48" x2="88" y2="48" label="3 / 5 LỖ" align="end" />
  </g>
);

const StabBindingDiagram = () => (
  <g>
    <rect x="74" y="28" width="172" height="126" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.05" />
    <line x1="106" y1="28" x2="106" y2="154" stroke="var(--rule)" strokeDasharray="3 2" />
    {[48, 76, 106, 134].map((y) => (
      <circle key={y} cx="90" cy={y} r="2.4" fill="var(--ink)" />
    ))}
    <path
      d="M 90 28 L 90 154 M 74 48 L 90 48 M 74 76 L 90 76 M 74 106 L 90 106 M 74 134 L 90 134"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Minimal Japanese cover label box */}
    <rect x="192" y="42" width="32" height="58" fill="var(--paper)" stroke="var(--ink)" strokeWidth="0.8" />
    <line x1="208" y1="50" x2="208" y2="92" stroke="var(--ink-muted)" strokeWidth="0.6" strokeDasharray="2 2" />
    <Leader x1="90" y1="76" x2="54" y2="66" label="4 LỖ" align="end" accent />
    <Leader x1="106" y1="126" x2="144" y2="132" label="YOTSUME TOJI" align="start" />
  </g>
);

const SpineCrossSectionDiagram: React.FC<{ variant: 'hollow' | 'tight' | 'springback' }> = ({
  variant,
}) => (
  <g>
    {/* Directly inspired by the attached Springback orthographic cross-section diagram! */}
    {/* Spine left arc */}
    <path
      d="M 102 48 C 54 48, 54 134, 102 134"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="2.4"
    />
    {/* Thick top & bottom boards */}
    <rect x="108" y="46" width="144" height="5" fill="var(--ink)" />
    <rect x="108" y="131" width="144" height="5" fill="var(--ink)" />
    {/* Hinge gaps (11mm style) */}
    <line x1="102" y1="41" x2="108" y2="41" stroke="var(--accent)" strokeWidth="0.8" />
    <text x="105" y="37" fontSize="6" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">GAP</text>
    {/* Inner textblock parallel leaves */}
    <path
      d="M 106 58 C 68 58, 68 124, 106 124 L 244 124 L 244 58 Z"
      fill="var(--surface)"
      stroke="var(--ink)"
      strokeWidth="0.9"
    />
    {[66, 74, 82, 90, 98, 106, 114].map((y) => (
      <line key={y} x1="94" y1={y} x2="244" y2={y} stroke="var(--ink-muted)" strokeWidth="0.55" strokeOpacity="0.5" />
    ))}

    {variant === 'hollow' && (
      <path
        d="M 102 53 C 62 53, 62 129, 102 129"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeDasharray="3 2"
      />
    )}
    {variant === 'springback' && (
      <path
        d="M 106 51 C 60 51, 60 131, 106 131"
        fill="none"
        stroke="var(--bronze)"
        strokeWidth="4.2"
      />
    )}
    {variant === 'tight' && (
      <path
        d="M 105 58 C 67 58, 67 124, 105 124"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3.2"
      />
    )}
    <Leader
      x1="72"
      y1="91"
      x2="26"
      y2="91"
      label={variant === 'springback' ? 'SPRING' : variant === 'hollow' ? 'HOLLOW' : 'TIGHT'}
      align="start"
      accent
    />
    <Leader x1="176" y1="48" x2="176" y2="28" label="THICK BOARD" align="middle" />
    <Leader x1="176" y1="134" x2="176" y2="154" label="TAPES & LINING" align="middle" />
  </g>
);

const RoundingBackingDiagram = () => (
  <g>
    {/* Flat state */}
    <rect x="34" y="64" width="66" height="54" fill="var(--surface)" stroke="var(--ink-muted)" strokeWidth="0.95" strokeDasharray="3 2" />
    {[74, 84, 94, 104].map((y) => (
      <line key={y} x1="34" y1={y} x2="100" y2={y} stroke="var(--rule)" strokeWidth="0.7" />
    ))}
    <text x="67" y="132" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">FLAT</text>
    <line x1="112" y1="91" x2="146" y2="91" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#ti-arrow)" />
    {/* Rounded + Backed shoulders */}
    <path d="M 180 54 C 156 72, 156 110, 180 128 L 266 128 L 266 54 Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.15" />
    {[66, 78, 91, 104, 116].map((y) => (
      <line key={y} x1="168" y1={y} x2="266" y2={y} stroke="var(--ink-muted)" strokeWidth="0.5" strokeOpacity="0.45" />
    ))}
    <path d="M 180 54 L 180 42 M 180 128 L 180 140" stroke="var(--accent)" strokeWidth="2.4" />
    <Leader x1="180" y1="45" x2="210" y2="30" label="SHOULDER 90°" align="start" accent />
    <Leader x1="162" y1="91" x2="132" y2="148" label="ROUNDING" align="middle" />
  </g>
);

const CordsLacingDiagram: React.FC<{ isLacing?: boolean }> = ({ isLacing }) => (
  <g>
    <rect x="108" y="34" width="104" height="114" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
    {[56, 91, 126].map((y) => (
      <g key={y}>
        <rect x="86" y={y - 4.5} width="148" height="9" rx="4" fill="var(--bronze)" fillOpacity="0.3" stroke="var(--bronze)" strokeWidth="0.9" />
        <line x1="108" y1={y} x2="212" y2={y} stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="4 2.5" />
      </g>
    ))}
    {isLacing && (
      <>
        <rect x="50" y="38" width="44" height="106" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <rect x="226" y="38" width="44" height="106" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        {[56, 91, 126].map((y) => (
          <g key={y}>
            <circle cx="80" cy={y - 3} r="2.2" fill="var(--ink)" />
            <circle cx="64" cy={y + 3} r="2.2" fill="var(--accent)" />
            <circle cx="240" cy={y - 3} r="2.2" fill="var(--ink)" />
            <circle cx="256" cy={y + 3} r="2.2" fill="var(--accent)" />
          </g>
        ))}
      </>
    )}
    <Leader
      x1="212"
      y1="56"
      x2="248"
      y2="30"
      label={isLacing ? 'DUAL HOLES' : 'CORDS / TAPES'}
      align="start"
      accent
    />
  </g>
);

/* -------------------------------------------------------------------------- */
/*  3. ADHESIVES & MATERIALS — Layer Bonds, Mull Weave & Reversibility        */
/* -------------------------------------------------------------------------- */

const MullDiagram = () => (
  <g>
    {/* Exploded spine + Super/Mull open-weave strip (straight from attached ref!) */}
    <rect x="78" y="38" width="54" height="108" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
    <rect x="188" y="38" width="54" height="108" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
    {/* Mull open weave spanning spine & boards */}
    <rect x="104" y="48" width="112" height="88" fill="url(#ti-mull)" stroke="var(--accent)" strokeWidth="1.2" />
    <rect x="142" y="36" width="36" height="112" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" />
    <Leader x1="118" y1="64" x2="54" y2="54" label="SUPER / GAUZE" align="end" accent />
    <Leader x1="160" y1="92" x2="246" y2="82" label="SPINE LINER" align="start" />
    <Leader x1="216" y1="126" x2="246" y2="142" label="ENDPAPER" align="start" />
  </g>
);

const AdhesiveLayerDiagram: React.FC<{ variant: 'wheat_paste' | 'gelatin' | 'pva' }> = ({
  variant,
}) => (
  <g>
    {/* Two paper substrates bonded by central adhesive film */}
    <rect x="64" y="50" width="192" height="22" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
    <rect x="64" y="106" width="192" height="22" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
    <rect
      x="64"
      y="74"
      width="192"
      height="30"
      fill={variant === 'pva' ? 'var(--surface-subtle)' : 'var(--bronze)'}
      fillOpacity={variant === 'pva' ? '0.9' : '0.26'}
      stroke={variant === 'pva' ? 'var(--ink)' : 'var(--accent)'}
      strokeWidth="1"
    />
    {/* Bond texture inside layer */}
    {variant === 'wheat_paste' && (
      <g stroke="var(--accent)" strokeWidth="0.9" fill="none">
        <path d="M 88 89 C 102 78, 114 100, 128 89 T 168 89 T 208 89 T 236 89" />
      </g>
    )}
    {variant === 'gelatin' && (
      <g stroke="var(--bronze)" strokeWidth="0.8">
        {[92, 126, 160, 194, 228].map((x) => (
          <line key={x} x1={x} y1="74" x2={x + 12} y2="104" />
        ))}
      </g>
    )}
    {variant === 'pva' && (
      <g fill="var(--ink-muted)">
        {[86, 110, 134, 158, 182, 206, 230].map((x) => (
          <circle key={x} cx={x} cy="89" r="2.2" />
        ))}
      </g>
    )}
    <text x="160" y="38" fontSize="7" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
      {variant === 'wheat_paste'
        ? 'HỒ TINH BỘT · HOÀN NGUYÊN (H₂O)'
        : variant === 'gelatin'
          ? 'GELATIN / ISINGLASS · GIA CƯỜNG SỢI'
          : 'PVA · TRUNG TÍNH · KHÔ NHANH'}
    </text>
    <Leader
      x1="210"
      y1="89"
      x2="246"
      y2="144"
      label={variant === 'pva' ? 'SYNTHETIC' : 'REVERSIBLE'}
      align="start"
      accent
    />
    <Leader x1="112" y1="118" x2="64" y2="146" label="CELLULOSE" align="end" />
  </g>
);

const MaterialParingDiagram: React.FC<{ isVellum?: boolean }> = ({ isVellum }) => (
  <g>
    {isVellum ? (
      <g>
        <rect x="68" y="48" width="184" height="84" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
        <rect x="68" y="48" width="184" height="22" fill="var(--bronze)" fillOpacity="0.22" stroke="var(--bronze)" strokeWidth="0.8" />
        {[84, 102, 120].map((y) => (
          <line key={y} x1="84" y1={y} x2="236" y2={y} stroke="var(--rule)" strokeWidth="0.7" />
        ))}
        <Leader x1="160" y1="58" x2="240" y2="30" label="DA BÊ / CỪU" align="start" accent />
        <Leader x1="160" y1="102" x2="240" y2="144" label="KHÔNG THUỘC HÓA" align="start" />
      </g>
    ) : (
      <g>
        <rect x="46" y="114" width="228" height="18" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <polygon points="62,114 232,114 232,92 128,92" fill="var(--bronze)" fillOpacity="0.32" stroke="var(--bronze)" strokeWidth="1.1" />
        <path d="M 140 97 L 246 42 L 252 48 L 144 102 Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.1" />
        <path d="M 176 96 A 30 30 0 0 0 166 82" fill="none" stroke="var(--accent)" strokeWidth="0.9" />
        <text x="184" y="84" fontSize="7" fill="var(--accent)" fontFamily="var(--font-mono)">15–20°</text>
        <Leader x1="128" y1="92" x2="62" y2="54" label="PARING KNIFE" align="end" />
        <Leader x1="68" y1="114" x2="68" y2="148" label="→ 0mm EDGE" align="start" accent />
      </g>
    )}
  </g>
);

/* -------------------------------------------------------------------------- */
/*  4. PATHOLOGY — Clean Diagnostic Sheets & Zoom Insets                      */
/* -------------------------------------------------------------------------- */

const PathologyDiagram: React.FC<{ variant: 'foxing' | 'red_rot' | 'cockling' | 'acid_decay' | 'worm_holes' }> = ({
  variant,
}) => (
  <g>
    {variant === 'cockling' ? (
      <g>
        <path
          d="M 60 66 Q 102 42, 144 68 T 226 62 T 264 72 L 264 128 Q 222 110, 178 130 T 98 124 T 60 134 Z"
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="1.1"
        />
        <path d="M 64 96 Q 104 72, 146 98 T 226 92 T 260 100" fill="none" stroke="var(--accent)" strokeDasharray="3 2" strokeWidth="0.95" />
        <line x1="144" y1="30" x2="144" y2="54" stroke="var(--accent)" strokeWidth="0.9" markerEnd="url(#ti-arrow)" />
        <Leader x1="210" y1="64" x2="242" y2="30" label="RH Δ%" align="start" accent />
        <text x="160" y="156" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">CO RÚM DẠNG SÓNG</text>
      </g>
    ) : (
      <g>
        {/* Clean page plate */}
        <rect
          x="84"
          y="30"
          width="116"
          height="122"
          fill={variant === 'red_rot' ? 'var(--accent-soft)' : 'var(--surface)'}
          stroke={variant === 'red_rot' ? 'var(--accent)' : 'var(--ink)'}
          strokeWidth="1.05"
        />
        {/* Zoom magnifier inset on the right (echoing binding-grid callout circles!) */}
        <circle cx="238" cy="88" r="28" fill="var(--paper)" stroke="var(--accent)" strokeWidth="1.05" />
        <line x1="184" y1="78" x2="210" y2="78" stroke="var(--accent)" strokeWidth="0.8" strokeDasharray="2 2" />

        {variant === 'foxing' && (
          <g fill="var(--bronze)">
            <circle cx="118" cy="56" r="5" fillOpacity="0.45" />
            <circle cx="130" cy="68" r="3" fillOpacity="0.5" />
            <circle cx="164" cy="82" r="7" fillOpacity="0.42" />
            <circle cx="152" cy="96" r="4" fillOpacity="0.55" />
            <circle cx="122" cy="118" r="5" fillOpacity="0.4" />
            {/* Zoomed spot */}
            <circle cx="238" cy="88" r="11" fillOpacity="0.3" />
            <circle cx="238" cy="88" r="4.5" fillOpacity="0.8" />
            <text x="238" y="130" fontSize="6" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">Fe²⁺ / MỐC</text>
          </g>
        )}
        {variant === 'red_rot' && (
          <g>
            <rect x="84" y="30" width="116" height="122" fill="url(#ti-accent-hatch)" />
            <circle cx="238" cy="88" r="18" fill="url(#ti-accent-hatch)" />
            {[224, 232, 240, 248, 236, 244].map((x, i) => (
              <circle key={i} cx={x} cy={98 + (i % 2) * 5} r="1.8" fill="var(--accent)" />
            ))}
            <text x="238" y="130" fontSize="6" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">BỘT DA ĐỎ</text>
          </g>
        )}
        {variant === 'acid_decay' && (
          <g stroke="var(--bronze)" strokeWidth="1.1" fill="none">
            <path d="M 200 30 L 172 44 L 182 58 L 200 66" />
            <path d="M 84 126 L 106 118 L 114 138 L 96 152" />
            <text x="238" y="92" fontSize="9" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)" fontWeight="600">pH&lt;4.5</text>
            <text x="238" y="130" fontSize="6" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">GIÒN GÃY</text>
          </g>
        )}
        {variant === 'worm_holes' && (
          <g>
            <circle cx="118" cy="64" r="3.8" fill="var(--ink)" />
            <circle cx="132" cy="70" r="2.6" fill="var(--ink)" />
            <path d="M 148 92 C 158 84, 168 100, 178 94" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
            {/* Zoomed tunnel fill */}
            <path d="M 222 86 C 232 76, 244 96, 254 88" fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
            <path d="M 224 86 C 232 78, 244 94, 252 88" fill="none" stroke="var(--surface)" strokeWidth="3.5" strokeDasharray="3 2" />
            <text x="238" y="130" fontSize="6" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">TRÁM BỘT GIẤY</text>
          </g>
        )}
      </g>
    )}
  </g>
);

/* -------------------------------------------------------------------------- */
/*  5. HISTORICAL STYLES — Exploded Isometric Case, Coptic, Mechanical Grid   */
/* -------------------------------------------------------------------------- */

const ExplodedCaseBindingDiagram = () => (
  <g>
    {/* Faithful minimalist vector homage to "Parts of a Typical Case-Bound Book" */}
    {/* Back cover case outlined in vermilion crimson */}
    <polygon points="48,46 116,24 116,120 48,142" fill="var(--surface-subtle)" stroke="var(--accent)" strokeWidth="1.6" />
    {/* Spine strip & cloth */}
    <path d="M 116 24 C 128 16, 136 16, 148 24 L 148 120 C 136 112, 128 112, 116 120 Z" fill="var(--accent)" fillOpacity="0.3" stroke="var(--accent)" strokeWidth="1.4" />
    {/* Front cover wing */}
    <polygon points="148,24 202,42 202,138 148,120" fill="var(--surface-subtle)" stroke="var(--accent)" strokeWidth="1.6" />

    {/* Exploded Super / Mull gauze layer */}
    <polygon points="122,44 146,52 146,126 122,118" fill="url(#ti-mull)" stroke="var(--bronze)" strokeWidth="0.9" />
    {/* Headband micro bar */}
    <rect x="128" y="34" width="14" height="5" rx="1" fill="var(--bronze)" stroke="var(--ink)" strokeWidth="0.7" />

    {/* Exploded Front Endpaper */}
    <polygon points="84,66 114,56 114,132 84,142" fill="var(--paper)" stroke="var(--ink)" strokeWidth="0.9" />

    {/* Exploded Bookblock signatures */}
    <polygon points="154,62 214,44 214,128 154,146" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.05" />
    {[0, 1, 2, 3].map((i) => (
      <polygon
        key={i}
        points={`${142 + i * 3},${66 - i * 1.5} ${154 + i * 3},${62 - i * 1.5} ${154 + i * 3},${146 - i * 1.5} ${142 + i * 3},${150 - i * 1.5}`}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth="0.7"
      />
    ))}
    <Leader x1="82" y1="36" x2="36" y2="28" label="CASE" align="start" accent />
    <Leader x1="135" y1="36" x2="210" y2="26" label="HEADBAND" align="start" />
    <Leader x1="134" y1="88" x2="48" y2="108" label="MULL" align="end" />
    <Leader x1="208" y1="104" x2="232" y2="104" label="BOOKBLOCK" align="start" />
    <Leader x1="98" y1="136" x2="72" y2="156" label="ENDPAPER" align="end" />
  </g>
);

const PerfectBindingExplodedDiagram = () => (
  <g>
    {/* Inspired by the clean isometric COVER / TEXTBLOCK / DOUBLE-SIDED TAPE reference */}
    <polygon points="88,42 186,22 222,42 124,62" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
    <polygon points="88,92 186,72 222,92 124,112" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.1" />
    <polygon points="124,112 222,92 222,110 124,130" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="0.9" />
    {/* Milled spine adhesive strip floating exploded in vermilion */}
    <polygon points="80,104 116,124 116,144 80,124" fill="var(--accent)" fillOpacity="0.82" stroke="var(--ink)" strokeWidth="0.9" />
    {[90, 100, 108].map((x) => (
      <line key={x} x1={x} y1={112 + (x - 80) * 0.55} x2={x} y2={128 + (x - 80) * 0.55} stroke="var(--surface)" strokeWidth="0.8" />
    ))}
    <Leader x1="158" y1="34" x2="226" y2="28" label="COVER" align="start" />
    <Leader x1="184" y1="106" x2="232" y2="122" label="TEXTBLOCK" align="start" />
    <Leader x1="94" y1="132" x2="48" y2="146" label="HOT-MELT" align="start" accent />
  </g>
);

const MechanicalGridDiagram = () => (
  <g>
    {/* Inspired by the attached 3x4 monochrome isometric binding styles grid with zoom circles */}
    {[
      { x: 52, label: 'SCREW' },
      { x: 136, label: 'COIL' },
      { x: 220, label: 'STITCH' },
    ].map((item, idx) => (
      <g key={item.label}>
        {/* Mini isometric book */}
        <polygon points={`${item.x},${56} ${item.x + 42},${46} ${item.x + 42},${116} ${item.x},${126}`} fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="0.95" />
        <polygon points={`${item.x - 10},${52} ${item.x},${56} ${item.x},${126} ${item.x - 10},${122}`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="0.85" />
        {/* Zoom circle over spine detail */}
        <circle cx={item.x - 6} cy="86" r="14" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1" />
        {idx === 0 && (
          <>
            <circle cx={item.x - 6} cy="80" r="2.6" fill="var(--ink)" />
            <circle cx={item.x - 6} cy="92" r="2.6" fill="var(--ink)" />
          </>
        )}
        {idx === 1 && (
          <g fill="none" stroke="var(--accent)" strokeWidth="1.2">
            <ellipse cx={item.x - 6} cy="79" rx="6" ry="2.2" />
            <ellipse cx={item.x - 6} cy="86" rx="6" ry="2.2" />
            <ellipse cx={item.x - 6} cy="93" rx="6" ry="2.2" />
          </g>
        )}
        {idx === 2 && (
          <g stroke="var(--accent)" strokeWidth="1.6">
            <line x1={item.x - 6} y1="76" x2={item.x - 6} y2="83" />
            <line x1={item.x - 6} y1="89" x2={item.x - 6} y2="96" />
          </g>
        )}
        <text x={item.x + 16} y="144" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
          {item.label}
        </text>
      </g>
    ))}
  </g>
);

const CopticStyleDiagram = () => (
  <g>
    {/* Exposed wood/board covers + linked signatures */}
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={92 + i * 32}
        y="36"
        width="20"
        height="110"
        fill={i === 0 || i === 3 ? 'var(--surface-subtle)' : 'var(--surface)'}
        stroke="var(--ink)"
        strokeWidth={i === 0 || i === 3 ? '1.3' : '0.9'}
      />
    ))}
    {/* Exposed chain link stitching */}
    {[56, 91, 126].map((y) => (
      <path
        key={y}
        d={`M 102 ${y} C 118 ${y - 12}, 118 ${y + 12}, 134 ${y} C 150 ${y - 12}, 150 ${y + 12}, 166 ${y} C 182 ${y - 12}, 182 ${y + 12}, 198 ${y}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.8"
      />
    ))}
    <Leader x1="150" y1="52" x2="226" y2="34" label="EXPOSED SPINE" align="start" accent />
    <Leader x1="102" y1="146" x2="160" y2="158" label="NGỬA PHẲNG 180°" align="middle" />
  </g>
);

const BradelSplitDiagram: React.FC<{ isSplit?: boolean }> = ({ isSplit }) => (
  <g>
    {isSplit ? (
      <g>
        {/* Split board clamping sewing tape inside */}
        <polygon points="62,62 178,62 178,80 62,80" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <polygon points="62,102 178,102 178,120 62,120" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <rect x="128" y="84" width="124" height="14" fill="var(--accent)" fillOpacity="0.26" stroke="var(--accent)" strokeWidth="1.1" />
        <Leader x1="196" y1="91" x2="232" y2="54" label="TAPE INSERT" align="start" accent />
        <Leader x1="106" y1="62" x2="62" y2="42" label="SPLIT BOARD" align="start" />
      </g>
    ) : (
      <g>
        {/* Bradel 3-piece case with French groove */}
        <rect x="46" y="42" width="84" height="98" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <rect x="144" y="42" width="32" height="98" fill="var(--accent)" fillOpacity="0.22" stroke="var(--accent)" strokeWidth="1.1" />
        <rect x="190" y="42" width="84" height="98" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
        <line x1="130" y1="36" x2="144" y2="36" stroke="var(--accent)" strokeWidth="0.9" markerStart="url(#ti-arrow)" markerEnd="url(#ti-arrow)" />
        <text x="137" y="30" fontSize="6" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">GROOVE</text>
        <Leader x1="88" y1="92" x2="88" y2="154" label="FRONT" align="middle" />
        <Leader x1="160" y1="92" x2="160" y2="154" label="SPINE STRIP" align="middle" accent />
        <Leader x1="232" y1="92" x2="232" y2="154" label="BACK" align="middle" />
      </g>
    )}
  </g>
);

const AdhesiveVsNonDiagram = () => (
  <g>
    <line x1="160" y1="26" x2="160" y2="154" stroke="var(--rule)" strokeDasharray="3 2" />
    {/* Left: Non-adhesive */}
    <rect x="44" y="54" width="38" height="72" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
    <rect x="92" y="54" width="38" height="72" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
    <path d="M 82 68 Q 87 62 92 68 M 82 90 Q 87 84 92 90 M 82 112 Q 87 106 92 112" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
    <text x="87" y="144" fontSize="6.5" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">NON-ADHESIVE</text>
    {/* Right: Adhesive */}
    <rect x="192" y="54" width="84" height="72" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="0.95" />
    <rect x="192" y="54" width="10" height="72" fill="var(--bronze)" fillOpacity="0.65" />
    <text x="234" y="144" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">ADHESIVE</text>
  </g>
);

/* -------------------------------------------------------------------------- */
/*  Fallback minimal plates for specialized Tools / Finishing / Standards     */
/* -------------------------------------------------------------------------- */

const SpecializedToolPlate: React.FC<{ diagramType: string; group: number }> = ({
  diagramType,
  group,
}) => {
  switch (diagramType) {
    case 'sewing_frame':
    case 'cutting_plough':
    case 'press':
      return (
        <g>
          <rect x="52" y="124" width="216" height="12" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
          <rect x="70" y="42" width="10" height="82" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
          <rect x="240" y="42" width="10" height="82" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
          <rect x="62" y="42" width="196" height="10" fill="var(--bronze)" fillOpacity="0.28" stroke="var(--ink)" strokeWidth="1" />
          {diagramType === 'sewing_frame' ? (
            [114, 144, 176, 206].map((x) => (
              <line key={x} x1={x} y1="52" x2={x} y2="124" stroke="var(--accent)" strokeWidth="1.8" />
            ))
          ) : diagramType === 'press' ? (
            <>
              <rect x="155" y="20" width="10" height="58" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.95" />
              <line x1="122" y1="24" x2="198" y2="24" stroke="var(--accent)" strokeWidth="2.8" strokeLinecap="round" />
              <rect x="102" y="82" width="116" height="42" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
            </>
          ) : (
            <>
              <rect x="108" y="86" width="104" height="38" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
              <polygon points="154,68 194,82 154,94" fill="var(--accent)" fillOpacity="0.3" stroke="var(--accent)" strokeWidth="1.1" />
            </>
          )}
          <text x="160" y="156" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
            {diagramType === 'sewing_frame' ? 'SEWING FRAME' : diagramType === 'press' ? 'STANDING PRESS' : 'CUTTING PLOUGH'}
          </text>
        </g>
      );

    case 'deacidification':
    case 'resizing':
    case 'leaf_casting':
      return (
        <g>
          <polygon points="50,92 270,92 252,138 68,138" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.05" />
          <line x1="60" y1="108" x2="260" y2="108" stroke="var(--accent)" strokeWidth="0.95" strokeDasharray="4 2.5" />
          <polygon points="94,76 226,76 212,122 108,122" fill="var(--surface)" stroke="var(--bronze)" strokeWidth="1" />
          <text x="160" y="58" fontSize="7.5" textAnchor="middle" fill="var(--accent)" fontFamily="var(--font-mono)">
            {diagramType === 'deacidification'
              ? 'Ca(HCO₃)₂ · pH 7.5–8.5'
              : diagramType === 'resizing'
                ? 'GELATIN 35–40°C'
                : 'BỘT GIẤY + CHÂN KHÔNG'}
          </text>
        </g>
      );

    case 'mitring':
      return (
        <g>
          <rect x="96" y="42" width="128" height="98" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.1" />
          <polygon points="78,24 242,24 224,42 96,42" fill="var(--bronze)" fillOpacity="0.28" stroke="var(--bronze)" strokeWidth="0.85" />
          <polygon points="242,24 242,158 224,140 224,42" fill="var(--bronze)" fillOpacity="0.28" stroke="var(--bronze)" strokeWidth="0.85" />
          <line x1="210" y1="56" x2="252" y2="14" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="3 2" />
          <Leader x1="224" y1="42" x2="180" y2="72" label="45° MITRE" align="end" accent />
        </g>
      );

    case 'gilding':
    case 'blind_tooling':
    case 'gauffering':
    case 'marbling':
    case 'pallet_fillet':
    case 'polishing_iron':
    case 'giggering':
      return (
        <g>
          <rect x="82" y="46" width="156" height="92" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.05" />
          <rect x="96" y="60" width="128" height="64" fill="none" stroke={diagramType === 'gilding' || diagramType === 'gauffering' ? 'var(--bronze)' : 'var(--accent)'} strokeWidth="1.6" />
          {diagramType === 'marbling' ? (
            <g stroke="var(--accent)" strokeWidth="0.9" fill="none">
              <path d="M 100 82 Q 134 68, 160 88 T 220 74" />
              <path d="M 100 102 Q 138 88, 164 108 T 220 94" stroke="var(--bronze)" />
            </g>
          ) : (
            <path d="M 160 76 L 172 92 L 160 108 L 148 92 Z" fill={diagramType === 'gilding' ? 'var(--bronze)' : 'none'} fillOpacity="0.5" stroke="var(--ink)" strokeWidth="0.95" />
          )}
          <text x="160" y="156" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
            {diagramType === 'gilding' ? 'GOLD LEAF 23K + GLAIRE' : diagramType === 'marbling' ? 'MARBLING / VÂN ĐÁ' : 'FINISHING / TOOLING'}
          </text>
        </g>
      );

    case 'condition_report':
    case 'treatment_proposal':
    case 'photo_doc':
      return (
        <g>
          <rect x="102" y="28" width="116" height="126" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
          <line x1="118" y1="48" x2="188" y2="48" stroke="var(--accent)" strokeWidth="1.6" />
          {[68, 84, 100, 116, 132].map((y, idx) => (
            <g key={y}>
              <rect x="118" y={y - 4.5} width="7" height="7" fill="none" stroke="var(--ink)" strokeWidth="0.8" />
              {idx < 3 && <path d={`M 119 ${y - 1} L 121 ${y + 1.5} L 124 ${y - 3.5}`} fill="none" stroke="var(--accent)" strokeWidth="1.1" />}
              <line x1="132" y1={y} x2={idx % 2 === 0 ? 202 : 188} y2={y} stroke="var(--rule)" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );

    default:
      return (
        <g>
          {/* Minimal clean isometric fallback book block + hairline callouts */}
          <polygon points="88,54 188,36 226,56 126,74" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" />
          <polygon points="126,74 226,56 226,126 126,144" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1" />
          <polygon points="88,54 126,74 126,144 88,124" fill="var(--accent)" fillOpacity="0.18" stroke="var(--ink)" strokeWidth="1" />
          <line x1="126" y1="74" x2="126" y2="144" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="160" y="160" fontSize="6.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
            NHÓM {group} · MINH HỌA KỸ THUẬT
          </text>
        </g>
      );
  }
};

/**
 * Primary exported minimalist SVG renderer covering all 5 core bookbinding groups
 * (`Anatomy`, `Sewing`, `Adhesives`, `Pathology`, `Historical Styles`).
 */
export const MinimalTermSvg: React.FC<{
  term: Pick<TermItem, 'id' | 'group' | 'diagramType' | 'term_en'>;
  className?: string;
}> = ({ term, className = 'h-full w-full' }) => {
  const category = getCoreIllustrationCategory(term);

  let body: React.ReactNode;
  switch (term.diagramType) {
    // Anatomy
    case 'bookblock':
      body = <BookblockDiagram />;
      break;
    case 'signature':
      body = <SignatureDiagram />;
      break;
    case 'endpaper':
      body = <EndpaperDiagram />;
      break;
    case 'endband':
      body = <EndbandHeadcapDiagram />;
      break;
    case 'headcap':
      body = <EndbandHeadcapDiagram isHeadcap />;
      break;
    case 'edges':
      body = <EdgesDiagram />;
      break;
    case 'raised_rib':
      body = <RaisedRibDiagram />;
      break;
    case 'hinge':
    case 'french_joint':
      body = <HingeDiagram />;
      break;

    // Sewing & Structure
    case 'kettle_stitch':
    case 'long_stitch':
      body = <KettleStitchDiagram />;
      break;
    case 'pamphlet_stitch':
      body = <PamphletStitchDiagram />;
      break;
    case 'stab_binding':
      body = <StabBindingDiagram />;
      break;
    case 'cords_tapes':
      body = <CordsLacingDiagram />;
      break;
    case 'lacing_in':
      body = <CordsLacingDiagram isLacing />;
      break;
    case 'rounding_backing':
      body = <RoundingBackingDiagram />;
      break;
    case 'hollow_back':
      body = <SpineCrossSectionDiagram variant="hollow" />;
      break;
    case 'tight_back':
      body = <SpineCrossSectionDiagram variant="tight" />;
      break;
    case 'springback':
      body = <SpineCrossSectionDiagram variant="springback" />;
      break;
    case 'paring':
      body = <MaterialParingDiagram />;
      break;

    // Adhesives & Materials
    case 'mull':
      body = <MullDiagram />;
      break;
    case 'wheat_paste':
    case 'reversibility':
      body = <AdhesiveLayerDiagram variant="wheat_paste" />;
      break;
    case 'gelatin':
      body = <AdhesiveLayerDiagram variant="gelatin" />;
      break;
    case 'pva':
      body = <AdhesiveLayerDiagram variant="pva" />;
      break;
    case 'vellum':
    case 'leather':
      body = <MaterialParingDiagram isVellum={term.diagramType === 'vellum'} />;
      break;

    // Pathology
    case 'foxing':
    case 'red_rot':
    case 'cockling':
    case 'acid_decay':
    case 'worm_holes':
      body = <PathologyDiagram variant={term.diagramType} />;
      break;

    // Historical Styles
    case 'case_binding':
      body = <ExplodedCaseBindingDiagram />;
      break;
    case 'perfect_binding':
      body = <PerfectBindingExplodedDiagram />;
      break;
    case 'mechanical':
      body = <MechanicalGridDiagram />;
      break;
    case 'coptic':
      body = <CopticStyleDiagram />;
      break;
    case 'split_board':
      body = <BradelSplitDiagram isSplit />;
      break;
    case 'bradel':
      body = <BradelSplitDiagram />;
      break;
    case 'adhesive_vs_non':
      body = <AdhesiveVsNonDiagram />;
      break;

    default:
      body = <SpecializedToolPlate diagramType={term.diagramType} group={term.group} />;
      break;
  }

  return (
    <svg
      viewBox="0 0 320 185"
      className={className}
      role="img"
      aria-label={`Minh họa kỹ thuật ${term.term_en} (${category})`}
    >
      <TechnicalSvgDefs />
      {/* Subtle archival border + quiet top-right category label */}
      <rect
        x="10"
        y="10"
        width="300"
        height="165"
        fill="none"
        stroke="var(--rule)"
        strokeWidth="0.7"
      />
      <text
        x="302"
        y="22"
        fontSize="5.8"
        textAnchor="end"
        fill="var(--ink-muted)"
        fontFamily="var(--font-mono)"
        letterSpacing="0.06em"
      >
        {category.toUpperCase()}
      </text>
      {body}
    </svg>
  );
};

export const CORE_ILLUSTRATION_GROUPS: CoreIllustrationCategory[] = [
  'Anatomy',
  'Sewing',
  'Adhesives',
  'Pathology',
  'Historical Styles',
];
