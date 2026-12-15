/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Code2, Monitor } from 'lucide-react';
import { InteractivePreview } from './components/InteractivePreview';
import { SourceExplorer } from './components/SourceExplorer';

export default function App() {
  const [workspaceTab, setWorkspaceTab] = useState<'preview' | 'files'>('preview');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="bg-[#071529] text-white border-b border-white/10 px-6 h-[52px] flex items-center justify-between gap-4">
        <div className="text-xs font-medium text-slate-300 truncate">
          XAMPP Package Ready: <code className="font-mono text-blue-300">campus-complaint-system/</code>
        </div>
        <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setWorkspaceTab('preview')}
            className={`px-3 py-1 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              workspaceTab === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Live UI Preview
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceTab('files')}
            className={`px-3 py-1 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              workspaceTab === 'files' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            PHP &amp; MySQL Files
          </button>
        </div>
      </div>

      {workspaceTab === 'preview' ? <InteractivePreview /> : <SourceExplorer />}
    </div>
  );
}
