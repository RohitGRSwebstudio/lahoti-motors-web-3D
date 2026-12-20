import { useState } from 'react';
import { Camera, Navigation, Zap } from 'lucide-react';
import { CarModel } from '../data/arenaCatalog';

type ScreenTab = 'camera' | 'map' | 'hybrid';

interface Props {
  car: CarModel;
}

export function SmartPlayInfotainment({ car }: Props) {
  const [tab, setTab] = useState<ScreenTab>('camera');
  const [hybridPhase, setHybridPhase] = useState<'assist' | 'regen' | 'idle'>('assist');
  const [camAngle, setCamAngle] = useState<'360' | 'front' | 'rear'>('360');

  return (
    <div className="border border-white/15 bg-[#08090D] p-3">
      {/* 9-inch Floating Glass Bezel Header */}
      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">
          9″ SMARTPLAY PRO+ · LIVE DISPLAY
        </span>
        <div className="flex items-center gap-1">
          {[
            { id: 'camera' as const, label: '360° Cam', icon: Camera },
            { id: 'map' as const, label: 'Nav Map', icon: Navigation },
            { id: 'hybrid' as const, label: 'Energy', icon: Zap },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1 whitespace-nowrap px-2 py-1 text-[10px] font-medium transition-colors ${
                  active ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'bg-white/5 text-white/60 hover:text-white'
                }`}
              >
                <Icon className="h-2.5 w-2.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Display Viewport */}
      <div className="relative h-[148px] w-full overflow-hidden border border-white/10 bg-[#0F131A]">
        {tab === 'camera' && (
          <div className="flex h-full items-center justify-between px-4">
            <svg viewBox="0 0 180 140" className="h-[130px] w-[170px]">
              {/* Radar proximity arcs */}
              <ellipse cx="90" cy="70" rx="74" ry="56" fill="none" stroke="rgba(197,164,126,0.22)" strokeDasharray="4 4" />
              <ellipse cx="90" cy="70" rx="54" ry="42" fill="none" stroke={camAngle === 'rear' ? '#C5A47E' : 'rgba(249,248,246,0.25)'} strokeWidth="1.5" />
              {/* Top-down car outline */}
              <rect x="68" y="34" width="44" height="72" rx="10" fill="#1F2430" stroke="#F9F8F6" strokeWidth="1.2" />
              <rect x="74" y="48" width="32" height="22" rx="3" fill="#0B0D11" />
              <rect x="74" y="76" width="32" height="16" rx="3" fill="#0B0D11" />
              {/* Guideline cone */}
              {camAngle !== 'rear' && (
                <path d="M74 32 L62 8 M106 32 L118 8" stroke="#C5A47E" strokeWidth="1.5" strokeDasharray="3 2" />
              )}
              {camAngle !== 'front' && (
                <path d="M74 108 L62 132 M106 108 L118 132" stroke="#C5A47E" strokeWidth="1.5" strokeDasharray="3 2" />
              )}
            </svg>
            <div className="flex flex-col gap-1.5 text-right">
              <p className="font-mono text-[10px] text-white/50">SURROUND VIEW</p>
              {(['360', 'front', 'rear'] as const).map((ang) => (
                <button
                  key={ang}
                  type="button"
                  onClick={() => setCamAngle(ang)}
                  className={`px-2.5 py-1 font-mono text-[10px] transition-colors ${
                    camAngle === ang ? 'bg-[#C5A47E] text-[#0B0D11]' : 'border border-white/15 text-white/70'
                  }`}
                >
                  {ang === '360' ? 'TOP 360°' : ang === 'front' ? 'FRONT VIEW' : 'REAR GUIDE'}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'map' && (
          <div className="relative h-full w-full">
            <svg viewBox="0 0 340 148" className="h-full w-full">
              {/* Subtle city street grid */}
              <path d="M0 32 H340 M0 74 H340 M0 116 H340 M60 0 V148 M150 0 V148 M250 0 V148" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              {/* Active Bidar Route Path */}
              <path
                d="M32 114 L96 86 L168 82 L228 48 L302 36"
                fill="none"
                stroke="#C5A47E"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Waypoint pins */}
              <circle cx="32" cy="114" r="5" fill="#F9F8F6" />
              <circle cx="302" cy="36" r="5" fill="#C5A47E" />
              <text x="20" y="134" fill="#F9F8F6" fontSize="9" fontFamily="JetBrains Mono">Naubad Yard</text>
              <text x="128" y="99" fill="rgba(255,255,255,0.55)" fontSize="8" fontFamily="JetBrains Mono">Udgir Rd</text>
              <text x="234" y="26" fill="#C5A47E" fontSize="9" fontFamily="JetBrains Mono">NH-65 · 4.2 km</text>
            </svg>
            <div className="absolute bottom-2 right-2 border border-white/15 bg-[#0B0D11]/90 px-2.5 py-1 font-mono text-[10px] text-[#F9F8F6]">
              ETA 11 MIN
            </div>
          </div>
        )}

        {tab === 'hybrid' && (
          <div className="flex h-full flex-col justify-between p-3">
            <svg viewBox="0 0 300 78" className="h-[74px] w-full">
              {/* Engine Box */}
              <rect x="12" y="18" width="68" height="40" fill="#181C24" stroke="#F9F8F6" strokeWidth="1" />
              <text x="46" y="36" fill="#F9F8F6" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">{car.displacement}</text>
              <text x="46" y="49" fill="rgba(255,255,255,0.55)" fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono">ENGINE</text>

              {/* Flow Line 1 */}
              <line
                x1="80"
                y1="38"
                x2="116"
                y2="38"
                stroke={hybridPhase === 'idle' ? 'rgba(255,255,255,0.18)' : '#C5A47E'}
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />

              {/* ISG Motor */}
              <rect x="116" y="18" width="68" height="40" fill="#181C24" stroke="#C5A47E" strokeWidth="1.2" />
              <text x="150" y="36" fill="#C5A47E" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">ISG</text>
              <text x="150" y="49" fill="rgba(255,255,255,0.55)" fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono">
                {car.hybridSupport ? 'SMART HYBRID' : 'IDLE STOP'}
              </text>

              {/* Flow Line 2 */}
              <line
                x1="184"
                y1="38"
                x2="220"
                y2="38"
                stroke={hybridPhase === 'regen' ? '#F9F8F6' : '#C5A47E'}
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />

              {/* Battery */}
              <rect x="220" y="18" width="68" height="40" fill="#181C24" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <text x="254" y="36" fill="#F9F8F6" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">LI-ION</text>
              <text x="254" y="49" fill="#C5A47E" fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono">
                {hybridPhase === 'regen' ? 'CHARGING' : hybridPhase === 'assist' ? 'ASSIST' : 'READY'}
              </text>
            </svg>

            <div className="flex items-center justify-center gap-1.5">
              {([
                { id: 'assist', label: 'Torque Assist' },
                { id: 'regen', label: 'Regen Braking' },
                { id: 'idle', label: 'Idle Stop' },
              ] as const).map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setHybridPhase(ph.id)}
                  className={`px-2.5 py-1 text-[10px] font-medium transition-colors ${
                    hybridPhase === ph.id ? 'bg-[#C5A47E] text-[#0B0D11]' : 'bg-white/5 text-white/60'
                  }`}
                >
                  {ph.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
