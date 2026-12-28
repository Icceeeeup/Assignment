import { Keyboard } from 'lucide-react';

/**
 * Displays styled retro keycap hints for the active game cabinet.
 */

export function ControlsGuide({ controls = [] }) {
  return (
    <div className="rounded-2xl border border-[#232846] bg-[#141729] p-4">
      <h3 className="mb-3 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
        <Keyboard className="h-4 w-4 text-[#00f0ff]" />
        Control Guide
      </h3>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {controls.map((ctrl) => (
          <div
            key={ctrl.keys}
            className="flex flex-col gap-1.5 rounded-xl border border-[#232846] bg-[#0e101c] p-3"
          >
            <kbd className="inline-flex w-fit items-center rounded-md border border-[#00f0ff]/40 bg-[#07080f] px-2 py-0.5 font-mono text-[11px] font-bold text-[#00f0ff] shadow-[0_2px_0_rgba(0,240,255,0.25)]">
              {ctrl.keys}
            </kbd>
            <span className="text-xs text-slate-300">{ctrl.action}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
