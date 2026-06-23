"use client";

import { FormEvent, useState } from "react";
import { ConfigPanel } from "./components/ConfigPanel";

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [username, setUsername] = useState("");
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfig, setShowConfig] = useState(true);

  const handleSaveConfig = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsConfigured(Boolean(apiKey.trim() && username.trim()));
    setShowConfig(false);
  };

  const handleResetConfig = () => {
    setApiKey("");
    setUsername("");
    setIsConfigured(false);
    setShowConfig(true);
  };

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-8 text-neutral-100">
      {showConfig ? (
        <ConfigPanel
          apiKey={apiKey}
          username={username}
          isConfigured={isConfigured}
          onApiKeyChange={setApiKey}
          onUsernameChange={setUsername}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setShowConfig(false)}
        />
      ) : (
        <div className="mx-auto max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <p className="text-sm font-bold text-white">Configuration saved.</p>
          <button
            type="button"
            onClick={() => setShowConfig(true)}
            className="mt-4 rounded-lg bg-[#d92323] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#f71414]"
          >
            Edit settings
          </button>
        </div>
      )}
    </main>
  );
}
