import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Clock,
  Film,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { PATCH_PRESETS, getPatchPreset } from '../data/banners';
import { CHARACTERS, WEAPONS } from '../data/catalog';
import { useAssetOverrides } from '../engine/assetOverrides';
import type { MeteorClipKey } from '../engine/gacha';
import type { SimulatorState } from '../types/gacha';

interface DirectorPanelProps {
  state: SimulatorState;
  onUpdateState: (updater: (prev: SimulatorState) => SimulatorState) => void;
  onResetAllData: () => void;
  onClose: () => void;
}

type DirectorTab = 'controls' | 'assets';

const METEOR_CLIP_LABELS: { key: MeteorClipKey; label: string }[] = [
  { key: '3star-single', label: '3★ Single Pull (3star-single.mp4)' },
  { key: '4star-single', label: '4★ Single Pull (4star-single.mp4)' },
  { key: '4star-multi', label: '4★ 10-Pull (4star-multi.mp4)' },
  { key: '5star-single', label: '5★ Single Pull (5star-single.mp4)' },
  { key: '5star-multi', label: '5★ 10-Pull (5star-multi.mp4)' },
  {
    key: 'capturing-radiance',
    label: 'Capturing Radiance (capturing-radiance.mp4)',
  },
];

function clampInt(val: string, min: number, max: number): number {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export const DirectorPanel: React.FC<DirectorPanelProps> = ({
  state,
  onUpdateState,
  onResetAllData,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<DirectorTab>('controls');
  const [confirmResetStep, setConfirmResetStep] = useState(false);

  const [selectedCharId, setSelectedCharId] = useState<string>(
    CHARACTERS[0]?.id ?? 'zibai',
  );
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>(
    WEAPONS[0]?.id ?? 'lightbearing_moonshard',
  );
  const [selectedVideoKey, setSelectedVideoKey] =
    useState<MeteorClipKey>('5star-multi');

  const { overrides, setOverride, removeOverride, clearAllOverrides } =
    useAssetOverrides();
  const activePatch = getPatchPreset(state.activePatchId);
  const overrideEntries = Object.entries(overrides);

  const setCurrency = (
    key: keyof SimulatorState['currencies'],
    raw: string,
  ) => {
    const num = clampInt(raw, 0, 9_999_999);
    onUpdateState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        [key]: num,
      },
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Director Panel"
      className="fixed inset-0 z-[70] flex justify-end bg-black/55"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: 480 }}
        animate={{ x: 0 }}
        exit={{ x: 480 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-[480px] h-full bg-[#0f1424]/95 border-l border-[#d3bc8e]/35 text-[#ece6d9] shadow-[0_0_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#151c31]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-[#f0cc7a]" />
            <div>
              <h2 className="text-base font-bold tracking-wide text-[#f6f1e4]">
                Director Panel
              </h2>
              <p className="text-xs text-[#9ca7c4]">
                Shortcut: Shift + D · Hidden during recording
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Director Panel"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Segmented Tabs: Controls | Local Asset Override */}
        <div className="grid grid-cols-2 gap-1.5 px-6 py-3 bg-[#12182b] border-b border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('controls')}
            className={`flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'controls'
                ? 'bg-[#2a3656] text-[#fff6e2] border border-[#f0cc7a]/70'
                : 'bg-[#172038] text-[#9eaac6] border border-white/10 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Controls</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('assets')}
            className={`flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'assets'
                ? 'bg-[#2a3656] text-[#fff6e2] border border-[#f0cc7a]/70'
                : 'bg-[#172038] text-[#9eaac6] border border-white/10 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>
              Local Asset Override
              {overrideEntries.length > 0 ? ` (${overrideEntries.length})` : ''}
            </span>
          </button>
        </div>

        {/* Scrollable Content */}
        {activeTab === 'controls' ? (
          <div className="flex-1 overflow-y-auto gi-scroll p-6 space-y-6 text-sm">
            {/* 1. Currencies */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Sparkles className="w-4 h-4" />
                <span>Currencies (Instant Apply)</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  id="dir-primogems"
                  label="Primogems"
                  value={state.currencies.primogems}
                  onChange={(v) => setCurrency('primogems', v)}
                />
                <NumberField
                  id="dir-intertwined"
                  label="Intertwined Fates"
                  value={state.currencies.intertwinedFates}
                  onChange={(v) => setCurrency('intertwinedFates', v)}
                />
                <NumberField
                  id="dir-acquaint"
                  label="Acquaint Fates"
                  value={state.currencies.acquaintFates}
                  onChange={(v) => setCurrency('acquaintFates', v)}
                />
                <NumberField
                  id="dir-starglitter"
                  label="Masterless Starglitter"
                  value={state.currencies.starglitter}
                  onChange={(v) => setCurrency('starglitter', v)}
                />
                <NumberField
                  id="dir-stardust"
                  label="Masterless Stardust"
                  value={state.currencies.stardust}
                  onChange={(v) => setCurrency('stardust', v)}
                />
              </div>
            </section>

            {/* 2. Exact Pity Controls */}
            <section className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Sliders className="w-4 h-4" />
                <span>Exact Pity &amp; Guarantees</span>
              </div>

              {/* Character Event Pool */}
              <div className="rounded-xl bg-[#172038] border border-white/10 p-3.5 space-y-3">
                <div className="text-xs font-bold text-[#f3d485]">
                  Character Event Pool (Shared Banner 1 &amp; 2)
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <NumberField
                    id="dir-char-pity5"
                    label="5★ Pity (0-89)"
                    value={state.pity.character.pity5}
                    min={0}
                    max={89}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          character: {
                            ...prev.pity.character,
                            pity5: clampInt(v, 0, 89),
                          },
                        },
                      }))
                    }
                  />
                  <NumberField
                    id="dir-char-pity4"
                    label="4★ Pity (0-9)"
                    value={state.pity.character.pity4}
                    min={0}
                    max={9}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          character: {
                            ...prev.pity.character,
                            pity4: clampInt(v, 0, 9),
                          },
                        },
                      }))
                    }
                  />
                  <NumberField
                    id="dir-char-radiance"
                    label="Radiance (0-3)"
                    value={state.pity.character.radianceCounter}
                    min={0}
                    max={3}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          character: {
                            ...prev.pity.character,
                            radianceCounter: clampInt(v, 0, 3),
                          },
                        },
                      }))
                    }
                  />
                </div>

                <label className="flex items-center justify-between pt-1 cursor-pointer">
                  <span className="text-xs text-[#d6dce9]">
                    50/50 Guaranteed Featured 5★
                  </span>
                  <input
                    type="checkbox"
                    checked={state.pity.character.guaranteedFeatured5Star}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          character: {
                            ...prev.pity.character,
                            guaranteedFeatured5Star: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#e9c46a] cursor-pointer"
                  />
                </label>
              </div>

              {/* Weapon Event Pool */}
              <div className="rounded-xl bg-[#172038] border border-white/10 p-3.5 space-y-3">
                <div className="text-xs font-bold text-[#f3d485]">
                  Weapon Event Pool (Epitome Invocation)
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <NumberField
                    id="dir-weap-pity5"
                    label="5★ Pity (0-79)"
                    value={state.pity.weapon.pity5}
                    min={0}
                    max={79}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          weapon: {
                            ...prev.pity.weapon,
                            pity5: clampInt(v, 0, 79),
                          },
                        },
                      }))
                    }
                  />
                  <NumberField
                    id="dir-weap-pity4"
                    label="4★ Pity (0-9)"
                    value={state.pity.weapon.pity4}
                    min={0}
                    max={9}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          weapon: {
                            ...prev.pity.weapon,
                            pity4: clampInt(v, 0, 9),
                          },
                        },
                      }))
                    }
                  />
                  <NumberField
                    id="dir-weap-fp"
                    label="Fate Point (0-1)"
                    value={state.pity.weapon.fatePoints}
                    min={0}
                    max={1}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          weapon: {
                            ...prev.pity.weapon,
                            fatePoints: clampInt(v, 0, 1),
                          },
                        },
                      }))
                    }
                  />
                </div>
              </div>

              {/* Standard Pool */}
              <div className="rounded-xl bg-[#172038] border border-white/10 p-3.5 space-y-3">
                <div className="text-xs font-bold text-[#9fb8ff]">
                  Standard Pool (Wanderlust Invocation)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <NumberField
                    id="dir-std-pity5"
                    label="5★ Pity (0-89)"
                    value={state.pity.standard.pity5}
                    min={0}
                    max={89}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          standard: {
                            ...prev.pity.standard,
                            pity5: clampInt(v, 0, 89),
                          },
                        },
                      }))
                    }
                  />
                  <NumberField
                    id="dir-std-pity4"
                    label="4★ Pity (0-9)"
                    value={state.pity.standard.pity4}
                    min={0}
                    max={9}
                    onChange={(v) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        pity: {
                          ...prev.pity,
                          standard: {
                            ...prev.pity.standard,
                            pity4: clampInt(v, 0, 9),
                          },
                        },
                      }))
                    }
                  />
                </div>
              </div>
            </section>

            {/* 3. Active Patch / Banner Selector */}
            <section className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Layers className="w-4 h-4" />
                <span>Active Patch / Banner Phase</span>
              </div>
              <div className="space-y-1.5">
                {PATCH_PRESETS.map((preset) => {
                  const active = state.activePatchId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          activePatchId: preset.id,
                          pity: {
                            ...prev.pity,
                            weapon: {
                              ...prev.pity.weapon,
                              epitomizedPathTargetId: null,
                              fatePoints: 0,
                            },
                          },
                        }))
                      }
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition cursor-pointer ${
                        active
                          ? 'bg-[#2a3656] border-[#f0cc7a] text-[#fff8e8] font-semibold'
                          : 'bg-[#172038] border-white/10 text-[#c6cee0] hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs leading-snug">
                        {preset.displayName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Overlays (UID, Time Remaining, Ping, Audio) */}
            <section className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <UserCheck className="w-4 h-4" />
                <span>Screen Overlays &amp; Audio</span>
              </div>

              {/* Custom UID */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="dir-custom-uid"
                    className="block text-[11px] text-[#a7b2cc] mb-1"
                  >
                    Custom UID Display
                  </label>
                  <input
                    id="dir-custom-uid"
                    type="text"
                    value={state.director.customUid}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          customUid: e.target.value,
                        },
                      }))
                    }
                    placeholder="1812912038"
                    className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-sm text-white focus:outline-none focus:border-[#f0cc7a]"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={state.director.showUid}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          showUid: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#e9c46a] cursor-pointer"
                  />
                  <span className="text-xs text-[#d6dce9]">Show UID</span>
                </label>
              </div>

              {/* Time Remaining Overlay */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="dir-time-remaining"
                    className="flex items-center gap-1.5 text-[11px] text-[#a7b2cc] mb-1"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Time Remaining Text</span>
                  </label>
                  <input
                    id="dir-time-remaining"
                    type="text"
                    value={state.director.timeRemainingText}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          timeRemainingText: e.target.value,
                        },
                      }))
                    }
                    placeholder="11 day(s) 13 minute(s)"
                    className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-sm text-white focus:outline-none focus:border-[#f0cc7a]"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={state.director.showTimeRemaining}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          showTimeRemaining: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#e9c46a] cursor-pointer"
                  />
                  <span className="text-xs text-[#d6dce9]">Show Timer</span>
                </label>
              </div>

              {/* Ping Readout */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="dir-ping-ms"
                    className="flex items-center gap-1.5 text-[11px] text-[#a7b2cc] mb-1"
                  >
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Signal Ping (ms)</span>
                  </label>
                  <input
                    id="dir-ping-ms"
                    type="number"
                    min={1}
                    max={999}
                    value={state.director.pingMs}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          pingMs: clampInt(e.target.value, 1, 999),
                        },
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#f0cc7a]"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={state.director.showPing}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        director: {
                          ...prev.director,
                          showPing: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#e9c46a] cursor-pointer"
                  />
                  <span className="text-xs text-[#d6dce9]">Show Ping</span>
                </label>
              </div>

              {/* Ambient Music */}
              <div className="flex items-center justify-between bg-[#172038] border border-white/10 rounded-lg px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs text-[#d6dce9]">
                  <Volume2 className="w-4 h-4 text-[#d3bc8e]" />
                  <span>Ambient Background Music</span>
                </div>
                <input
                  type="checkbox"
                  checked={state.director.bgmEnabled}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      director: {
                        ...prev.director,
                        bgmEnabled: e.target.checked,
                      },
                    }))
                  }
                  className="w-4 h-4 accent-[#e9c46a] cursor-pointer"
                />
              </div>
            </section>

            {/* 5. 2-Step Reset All Data Button */}
            <section className="pt-3 border-t border-white/10">
              {!confirmResetStep ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetStep(true)}
                  className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-[#3b1f27] hover:bg-[#4e2631] border border-[#d65f6e]/50 text-[#ffc4cb] text-xs font-semibold transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset All Data (Pity, History, Inventory, Shop)</span>
                </button>
              ) : (
                <div className="rounded-xl bg-[#3d1c24] border border-[#f26b7a] p-3 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-[#ffd2d7]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff8694]" />
                    <span>
                      Confirm reset? This clears all pity counters, wish history
                      logs, owned constellations/weapons, and monthly shop
                      limits.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(false)}
                      className="flex-1 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAllData();
                        setConfirmResetStep(false);
                      }}
                      className="flex-1 h-9 rounded-lg bg-[#d94657] hover:bg-[#eb5466] text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Reset All
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          /* LOCAL ASSET OVERRIDE TAB (IndexedDB Persistent Drag-and-Drop) */
          <div className="flex-1 overflow-y-auto gi-scroll p-6 space-y-5 text-sm">
            <p className="text-xs leading-relaxed text-[#a8b3cf] bg-[#172038] border border-white/10 rounded-xl p-3">
              Drop or select local PNG/JPG/WebP artwork or MP4 meteor videos
              below. Overrides are saved in browser IndexedDB, apply live
              immediately, and persist across page reloads.
            </p>

            {/* Sky Backdrop Override */}
            <section className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <ImageIcon className="w-4 h-4" />
                <span>Sky Background (/assets/ui/wish-bg.jpg)</span>
              </div>
              <AssetDropZone
                label="Sky Background Image"
                accept="image/*"
                previewUrl={overrides['ui:wish-bg']}
                onFile={(f) => setOverride('ui:wish-bg', f)}
                onRemove={() => removeOverride('ui:wish-bg')}
              />
            </section>

            {/* Active Patch 4 Banner PNG Overrides */}
            <section className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Layers className="w-4 h-4" />
                <span>Active Patch Banners (1296×674 PNG)</span>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    key: `banner:${activePatch.char1.id}`,
                    label: `Char 1: ${activePatch.char1.bannerName}`,
                  },
                  {
                    key: `banner:${activePatch.char2.id}`,
                    label: `Char 2: ${activePatch.char2.bannerName}`,
                  },
                  {
                    key: `banner:${activePatch.weapon.id}`,
                    label: `Weapon: ${activePatch.weapon.bannerName}`,
                  },
                  {
                    key: `banner:${activePatch.standard.id}`,
                    label: `Standard: ${activePatch.standard.bannerName}`,
                  },
                ].map((slot) => (
                  <AssetDropZone
                    key={slot.key}
                    label={slot.label}
                    accept="image/*"
                    previewUrl={overrides[slot.key]}
                    onFile={(f) => setOverride(slot.key, f)}
                    onRemove={() => removeOverride(slot.key)}
                  />
                ))}
              </div>
            </section>

            {/* Character Splash Art Override */}
            <section className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Sparkles className="w-4 h-4" />
                <span>Character Splash Art (Transparent PNG)</span>
              </div>
              <select
                aria-label="Select Character to Override"
                value={selectedCharId}
                onChange={(e) => setSelectedCharId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-xs text-white focus:outline-none focus:border-[#f0cc7a]"
              >
                {CHARACTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.rarity}★ {c.name} ({c.element})
                    {overrides[`character:${c.id}`] ? ' ✓' : ''}
                  </option>
                ))}
              </select>
              <AssetDropZone
                label={`Splash for ${CHARACTERS.find((c) => c.id === selectedCharId)?.name ?? selectedCharId}`}
                accept="image/*"
                previewUrl={overrides[`character:${selectedCharId}`]}
                onFile={(f) => setOverride(`character:${selectedCharId}`, f)}
                onRemove={() => removeOverride(`character:${selectedCharId}`)}
              />
            </section>

            {/* Weapon Gacha Art Override */}
            <section className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Sparkles className="w-4 h-4" />
                <span>Weapon Gacha Art (Transparent PNG)</span>
              </div>
              <select
                aria-label="Select Weapon to Override"
                value={selectedWeaponId}
                onChange={(e) => setSelectedWeaponId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-xs text-white focus:outline-none focus:border-[#f0cc7a]"
              >
                {WEAPONS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.rarity}★ {w.name} ({w.weaponType})
                    {overrides[`weapon:${w.id}`] ? ' ✓' : ''}
                  </option>
                ))}
              </select>
              <AssetDropZone
                label={`Art for ${WEAPONS.find((w) => w.id === selectedWeaponId)?.name ?? selectedWeaponId}`}
                accept="image/*"
                previewUrl={overrides[`weapon:${selectedWeaponId}`]}
                onFile={(f) => setOverride(`weapon:${selectedWeaponId}`, f)}
                onRemove={() => removeOverride(`weapon:${selectedWeaponId}`)}
              />
            </section>

            {/* Meteor Video Override */}
            <section className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                <Film className="w-4 h-4" />
                <span>Meteor Cutscene Video (MP4 / WebM)</span>
              </div>
              <select
                aria-label="Select Meteor Video Slot"
                value={selectedVideoKey}
                onChange={(e) =>
                  setSelectedVideoKey(e.target.value as MeteorClipKey)
                }
                className="w-full h-9 px-3 rounded-lg bg-[#172038] border border-white/15 text-xs text-white focus:outline-none focus:border-[#f0cc7a]"
              >
                {METEOR_CLIP_LABELS.map((clip) => (
                  <option key={clip.key} value={clip.key}>
                    {clip.label}
                    {overrides[`video:${clip.key}`] ? ' ✓' : ''}
                  </option>
                ))}
              </select>
              <AssetDropZone
                label={`Video for ${selectedVideoKey}`}
                accept="video/mp4,video/webm,video/*"
                isVideo
                previewUrl={overrides[`video:${selectedVideoKey}`]}
                onFile={(f) => setOverride(`video:${selectedVideoKey}`, f)}
                onRemove={() => removeOverride(`video:${selectedVideoKey}`)}
              />
            </section>

            {/* Active Overrides Summary & Clear All */}
            {overrideEntries.length > 0 && (
              <section className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#d3bc8e]">
                    Active Overrides ({overrideEntries.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => void clearAllOverrides()}
                    className="flex items-center gap-1.5 text-xs text-[#ff9fa9] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                </div>
                <div className="space-y-1.5">
                  {overrideEntries.map(([key]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#172038] border border-white/10 text-xs"
                    >
                      <span className="truncate text-[#dce3f4] font-mono">
                        {key}
                      </span>
                      <button
                        type="button"
                        onClick={() => void removeOverride(key)}
                        className="text-[#ff9fa9] hover:text-white ml-2 shrink-0 cursor-pointer"
                        aria-label={`Remove ${key} override`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </motion.aside>
    </div>
  );
};

interface AssetDropZoneProps {
  label: string;
  accept: string;
  previewUrl?: string;
  isVideo?: boolean;
  onFile: (file: File) => Promise<void>;
  onRemove: () => Promise<void>;
}

const AssetDropZone: React.FC<AssetDropZoneProps> = ({
  label,
  accept,
  previewUrl,
  isVideo = false,
  onFile,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    void onFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`rounded-xl border border-dashed p-3 transition ${
        dragging
          ? 'bg-[#253459] border-[#f0cc7a]'
          : 'bg-[#172038] border-white/20 hover:border-[#d3bc8e]/65'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {previewUrl ? (
            isVideo ? (
              <div className="w-12 h-9 rounded bg-[#0c1222] border border-[#f0cc7a]/50 flex items-center justify-center shrink-0 text-[#f0cc7a]">
                <Film className="w-4 h-4" />
              </div>
            ) : (
              <img
                src={previewUrl}
                alt=""
                className="w-14 h-9 rounded object-cover border border-[#f0cc7a]/50 shrink-0 bg-[#0d1323]"
              />
            )
          ) : (
            <div className="w-10 h-9 rounded bg-[#0e1528] border border-white/10 flex items-center justify-center shrink-0 text-[#7d89a8]">
              <Upload className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#f2ece0] truncate">
              {label}
            </div>
            <div className="text-[11px] text-[#98a4c2]">
              {previewUrl
                ? 'Custom override active (IndexedDB)'
                : 'Drag & drop or click Upload'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-2.5 h-7 rounded-md bg-[#2a3656] hover:bg-[#364670] text-[#fff6e2] text-[11px] font-semibold cursor-pointer"
          >
            {previewUrl ? 'Replace' : 'Upload'}
          </button>
          {previewUrl && (
            <button
              type="button"
              onClick={() => void onRemove()}
              aria-label={`Clear ${label}`}
              className="px-2 h-7 rounded-md bg-[#3b1f27] hover:bg-[#522733] text-[#ffb9c1] text-[11px] font-semibold cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (val: string) => void;
}

const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  min = 0,
  max = 9_999_999,
  onChange,
}) => (
  <div>
    <label htmlFor={id} className="block text-[11px] text-[#a7b2cc] mb-1">
      {label}
    </label>
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-9 px-2.5 rounded-lg bg-[#0d1323] border border-white/15 text-sm font-semibold text-white tabular-nums focus:outline-none focus:border-[#f0cc7a]"
    />
  </div>
);
