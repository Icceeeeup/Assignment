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
  { id: 'segaMD', label: 'Sega Genesis' },
  { id: 'atari2600', label: 'Atari 2600' },
  { id: 'arcade', label: 'Arcade (MAME)' },
];

export function EmulatorJSSlot({ defaultCore = 'gba', gameTitle = 'ROM', onSwitchToHtml5 }) {
  const [core, setCore] = useState(defaultCore);
  const [romUrl, setRomUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [romName, setRomName] = useState('');
  const [isObjectUrl, setIsObjectUrl] = useState(false);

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
    if (isObjectUrl && romUrl) URL.revokeObjectURL(romUrl);
    const objectUrl = URL.createObjectURL(file);
    setRomUrl(objectUrl);
    setRomName(file.name);
    setIsObjectUrl(true);
  };

  const handleLoadUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    if (isObjectUrl && romUrl) URL.revokeObjectURL(romUrl);
    setRomUrl(urlInput.trim());
    setRomName(urlInput.trim().split('/').pop() || 'Remote ROM');
    setIsObjectUrl(false);
  };

  const clearRom = () => {
    if (isObjectUrl && romUrl) URL.revokeObjectURL(romUrl);
    setRomUrl('');
    setRomName('');
    setIsObjectUrl(false);
  };

  const iframeDoc = useMemo(() => {
    if (!romUrl) return '';
    const safeUrl = JSON.stringify(romUrl);
    const safeCore = JSON.stringify(core);
    const safeTitle = JSON.stringify(gameTitle);

    return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    html, body, #game { margin: 0; padding: 0; width: 100%; height: 100%; background: #050712; overflow: hidden; }
  </style>
</head>
<body>
  <div id="game"></div>
  <script>
    window.EJS_player = "#game";
    window.EJS_core = ${safeCore};
    window.EJS_gameName = ${safeTitle};
    window.EJS_gameUrl = ${safeUrl};
    window.EJS_color = "#00f0ff";
    window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
    window.EJS_startOnLoaded = true;
  </script>
  <script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
</body>
</html>`;
  }, [romUrl, core, gameTitle]);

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
          <button
            type="button"
            onClick={clearRom}
            className="inline-flex items-center gap-1 rounded-lg border border-[#ff2e93]/40 bg-[#ff2e93]/10 px-2.5 py-1 font-mono text-[11px] text-[#ff2e93] hover:bg-[#ff2e93]/20"
          >
            <Trash2 className="h-3 w-3" />
            Eject ROM
          </button>
        </div>

        <iframe
          title={`EmulatorJS — ${gameTitle}`}
          srcDoc={iframeDoc}
          allow="fullscreen; gamepad; autoplay"
          className="h-[460px] w-full rounded-xl border border-[#a855f7]/40 bg-[#050712]"
        />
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
