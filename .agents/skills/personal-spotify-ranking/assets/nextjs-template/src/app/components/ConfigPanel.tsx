import type { FormEvent } from "react";

export function ConfigPanel({
  apiKey,
  username,
  isConfigured,
  onApiKeyChange,
  onUsernameChange,
  onSave,
  onReset,
  onClose,
}: {
  apiKey: string;
  username: string;
  isConfigured: boolean;
  onApiKeyChange: (value: string) => void;
  onUsernameChange: (value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mb-8 max-w-md mx-auto shadow-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          Configuration Terminal
        </h2>
        {isConfigured && (
          <button
            type="button"
            onClick={onClose}
            aria-label="設定を閉じる"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-700 text-sm font-bold text-neutral-400 transition-colors hover:border-neutral-500 hover:text-white"
          >
            ×
          </button>
        )}
      </div>
      <form onSubmit={onSave} className="space-y-4">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1 font-bold">
            Last.fm Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(event) => onUsernameChange(event.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#20D05D] text-white"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1 font-bold">
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(event) => onApiKeyChange(event.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#20D05D] text-white"
            required
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 bg-[#d92323] hover:bg-[#f71414] text-white text-xs font-bold py-2 rounded-lg transition-colors"
          >
            Apply
          </button>
          {isConfigured && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 bg-neutral-800 text-neutral-300 text-xs font-bold py-2 rounded-lg transition-colors hover:bg-[#20D05D] hover:text-white"
            >
              Reset
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
