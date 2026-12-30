import { useState, useEffect, useMemo } from 'react';
import { Upload, Cpu, Link as LinkIcon, Play, Trash2, Gamepad2 } from 'lucide-react';
import { Badge } from '../../components';

/**
 * EmulatorJS Wrapper Slot
 * -----------------------
 * Embeds the official EmulatorJS loader inside a sandboxed iframe `srcDoc`
 * so teammates can load legal/homebrew ROM files (.nes, .sfc, .gba, .bin, .zip)
 * via drag-and-drop, file picker, or URL — with zero bundle bloat.
 */

const CORES = [
  { id: 'nes', label: 'NES' },
  { id: 'snes', label: 'SNES' },
  { id: 'gba', label: 'Game Boy Advance' },
  { id: 'gb', label: 'Game Boy / Color' },
  { id: 'segaMD', label: 'Sega Genesis' },
  { id: 'atari2600', label: 'Atari 2600' },
  { id: 'fbneo', label: 'Arcade (FBNeo)' },
  { id: 'arcade', label: 'Arcade (MAME)' },
];

const EXTENSION_CORE_MAP = {
  nes: 'nes',
  sfc: 'snes',
  smc: 'snes',
  gba: 'gba',
  gb: 'gb',
  gbc: 'gb',
  md: 'segaMD',
  bin: 'segaMD',
  zip: 'fbneo',
};

function detectCoreFromFilename(filename, fallbackCore) {
  if (!filename) return fallbackCore;
  const cleanName = filename.split('?')[0].split('#')[0];
  const ext = cleanName.split('.').pop()?.toLowerCase();
  return EXTENSION_CORE_MAP[ext] || fallbackCore;
}

export function EmulatorJSSlot({ game = null, defaultCore = 'gba', gameTitle = 'ROM', onSwitchToHtml5 }) {
  const safeDefaultCore = defaultCore || 'gba';
  const preloadedUrl = game?.rom_url || game?.embed_url || '';
  const preloadedCore = detectCoreFromFilename(preloadedUrl, game?.core || safeDefaultCore);

  const [core, setCore] = useState(preloadedCore);
  const [romUrl, setRomUrl] = useState(preloadedUrl);
  const [urlInput, setUrlInput] = useState('');
  const [romName, setRomName] = useState(
    preloadedUrl ? preloadedUrl.split('/').pop() || gameTitle : ''
  );
  const [isObjectUrl, setIsObjectUrl] = useState(false);

  // Sync automatically when switching to a game with a pre-loaded ROM
  useEffect(() => {
    setCore(preloadedCore);
    setRomUrl(preloadedUrl);
    setRomName(preloadedUrl ? preloadedUrl.split('/').pop() || gameTitle : '');
    setIsObjectUrl(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.id, preloadedUrl]);

  // Revoke object URL on change/unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (isObjectUrl && romUrl) {
        URL.revokeObjectURL(romUrl);
      }
    };
  }, [romUrl, isObjectUrl]);

  const handleFileChange = (file) => {
    if (!file) return;
    const detectedCore = detectCoreFromFilename(file.name, core);
    const objectUrl = URL.createObjectURL(file);
    setCore(detectedCore);
    setRomUrl(objectUrl);
    setRomName(file.name);
    setIsObjectUrl(true);
  };

  const handleLoadUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const targetUrl = urlInput.trim();
    const detectedCore = detectCoreFromFilename(targetUrl, core);
    setCore(detectedCore);
    setRomUrl(targetUrl);
    setRomName(targetUrl.split('/').pop() || 'Remote ROM');
    setIsObjectUrl(false);
  };

  const clearRom = () => {
    setRomUrl('');
    setRomName('');
    setIsObjectUrl(false);
  };

  const resetToPreloaded = () => {
    if (!preloadedUrl) return;
    setCore(preloadedCore);
    setRomUrl(preloadedUrl);
    setRomName(preloadedUrl.split('/').pop() || gameTitle);
    setIsObjectUrl(false);
  };

  const baseUrl = import.meta.env.BASE_URL || '/';

  const resolvedRomUrl = useMemo(() => {
    if (!romUrl) return '';
    if (romUrl.startsWith('blob:') || /^https?:\/\//i.test(romUrl)) {
      return romUrl;
    }
    const prefixedPath = romUrl.startsWith('/')
      ? `${baseUrl}${romUrl.replace(/^\/+/, '')}`
      : romUrl;
    if (typeof window !== 'undefined') {
      return new URL(prefixedPath, window.location.origin).href;
    }
    return prefixedPath;
  }, [romUrl, baseUrl]);

  const iframeSrc = useMemo(() => {
    if (!resolvedRomUrl) return '';
    const params = new URLSearchParams({
      core,
      url: resolvedRomUrl,
      name: romName || gameTitle,
    });
    return `${baseUrl}emulator.html?${params.toString()}`;
  }, [resolvedRomUrl, core, romName, gameTitle, baseUrl]);

  if (romUrl) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#232846] bg-[#0e101c] px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Badge variant="purple" icon={Cpu}>
              {core}
            </Badge>
            <span className="truncate font-mono text-slate-200">{romName}</span>
          </div>
          <div className="flex items-center gap-2">
            {preloadedUrl && romUrl !== preloadedUrl && (
              <button
                type="button"
                onClick={resetToPreloaded}
                className="inline-flex items-center gap-1 rounded-lg border border-[#00f0ff]/40 bg-[#00f0ff]/10 px-2.5 py-1 font-mono text-[11px] text-[#00f0ff] hover:bg-[#00f0ff]/20"
              >
                <Play className="h-3 w-3" />
                Default ROM
              </button>
            )}
            <button
              type="button"
              onClick={clearRom}
              className="inline-flex items-center gap-1 rounded-lg border border-[#ff2e93]/40 bg-[#ff2e93]/10 px-2.5 py-1 font-mono text-[11px] text-[#ff2e93] hover:bg-[#ff2e93]/20"
            >
              <Trash2 className="h-3 w-3" />
              Eject ROM
            </button>
          </div>
        </div>

        <iframe
          key={`${core}-${resolvedRomUrl}`}
          title={`EmulatorJS — ${gameTitle}`}
          src={iframeSrc}
          allow="fullscreen; gamepad; autoplay"
          className="h-[460px] w-full rounded-xl border border-[#a855f7]/40 bg-[#050712]"
        />

        {/* Secondary manual custom ROM upload button below the cabinet screen */}
        <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-[#232846] bg-[#0e101c] px-3.5 py-2.5 sm:flex-row">
          <p className="font-mono text-[11px] text-slate-400">
            Supports .nes, .sfc, .gba, .gb, and FBNeo non-merged arcade .zip files.
          </p>
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#a855f7]/50 bg-[#a855f7]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#c084fc] transition hover:bg-[#a855f7] hover:text-white">
            <Upload className="h-3.5 w-3.5" />
            Load Custom ROM
            <input
              type="file"
              accept=".nes,.sfc,.smc,.gba,.gb,.gbc,.bin,.md,.gen,.a26,.zip"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFileChange(e.dataTransfer.files?.[0]);
      }}
      className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#a855f7]/40 bg-[#070813] p-6 text-center transition hover:border-[#00f0ff]/60"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a855f7]/50 bg-[#a855f7]/15 text-[#c084fc] shadow-[0_0_24px_rgba(168,85,247,0.28)]">
        <Cpu className="h-7 w-7" />
      </div>

      <h3 className="mt-4 font-display text-xl font-bold text-white">EmulatorJS ROM Slot</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">
        Drag &amp; drop a homebrew or legally dumped ROM file (<span className="font-mono text-slate-200">.nes, .sfc, .gba, .bin, .zip</span>) to boot inside the browser via EmulatorJS.
      </p>

      {/* Core Selector */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className="font-mono text-[11px] uppercase text-slate-500">Core:</span>
        <select
          value={core}
          onChange={(e) => setCore(e.target.value)}
          className="rounded-lg border border-[#232846] bg-[#141729] px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-[#00f0ff]"
        >
          {CORES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#a855f7] px-4 py-2 font-display text-sm font-bold text-white transition hover:bg-[#b975fa]">
          <Upload className="h-4 w-4" />
          Load ROM File
          <input
            type="file"
            accept=".nes,.sfc,.smc,.gba,.gb,.gbc,.bin,.md,.gen,.a26,.zip"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
            className="hidden"
          />
        </label>
      </div>

      {/* Homebrew URL Form */}
      <form onSubmit={handleLoadUrl} className="mt-4 flex w-full max-w-md gap-2">
        <div className="relative flex-1">
          <LinkIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste HTTPS homebrew ROM URL..."
            className="w-full rounded-xl border border-[#232846] bg-[#0e101c] py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl border border-[#00f0ff]/50 bg-[#00f0ff]/10 px-3 py-2 font-mono text-xs font-bold text-[#00f0ff] hover:bg-[#00f0ff] hover:text-[#07080f]"
        >
          <Play className="h-3 w-3 fill-current" />
          Boot
        </button>
      </form>

      <p className="mt-3 font-mono text-[11px] text-slate-400">
        Supports .nes, .sfc, .gba, .gb, and FBNeo non-merged arcade .zip files.
      </p>

      {onSwitchToHtml5 && (
        <button
          type="button"
          onClick={onSwitchToHtml5}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#232846] bg-[#141729] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#39ff14]/60 hover:text-[#39ff14]"
        >
          <Gamepad2 className="h-4 w-4" />
          No ROM handy? Play Built-in HTML5 Arcade Fallback
        </button>
      )}
    </div>
  );
}
