import { useMemo, useState } from 'react';
import { Check, Copy, Database, FileCode2, FolderOpen, Terminal } from 'lucide-react';

const rawProjectFiles = import.meta.glob('/campus-complaint-system/**/*', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

interface ProjectFile {
  path: string;
  folder: string;
  name: string;
  content: string;
  lines: number;
}

export function SourceExplorer() {
  const files = useMemo<ProjectFile[]>(() => {
    return Object.entries(rawProjectFiles)
      .map(([fullPath, content]) => {
        const cleanPath = fullPath.replace(/^\/campus-complaint-system\//, '');
        const parts = cleanPath.split('/');
        const name = parts[parts.length - 1];
        const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : 'root';
        return {
          path: cleanPath,
          folder,
          name,
          content,
          lines: content.split('\n').length,
        };
      })
      .sort((a, b) => {
        if (a.folder === 'root' && b.folder !== 'root') return -1;
        if (a.folder !== 'root' && b.folder === 'root') return 1;
        return a.path.localeCompare(b.path);
      });
  }, []);

  const [selectedPath, setSelectedPath] = useState<string>(() => {
    return files.find((f) => f.path === 'index.php')?.path ?? files[0]?.path ?? '';
  });
  const [copied, setCopied] = useState(false);

  const selectedFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const groupedFolders = useMemo(() => {
    const map = new Map<string, ProjectFile[]>();
    for (const file of files) {
      const list = map.get(file.folder) ?? [];
      list.push(file);
      map.set(file.folder, list);
    }
    return Array.from(map.entries());
  }, [files]);

  const handleCopy = async () => {
    if (!selectedFile) return;
    await navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F3A]">
            XAMPP Project Source Files
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete PHP, MySQL, HTML5, CSS3, and Vanilla JavaScript codebase inside{' '}
            <code className="text-xs bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
              campus-complaint-system/
            </code>
            .
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 tabular-nums">
          <span>{files.length} files generated</span>
          <span aria-hidden="true">·</span>
          <span>Admin Demo: <code className="font-mono text-[#0B1F3A]">admin / Admin@123</code></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0B1F3A] flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-600" />
              campus-complaint-system/
            </span>
            <span className="text-xs text-slate-500 tabular-nums">{files.length} files</span>
          </div>

          <div className="p-2 max-h-[620px] overflow-y-auto space-y-3">
            {groupedFolders.map(([folder, folderFiles]) => (
              <div key={folder}>
                <div className="px-2.5 py-1 text-xs font-semibold text-slate-500">
                  {folder === 'root' ? 'Root Pages & Docs' : `${folder}/`}
                </div>
                <div className="space-y-0.5">
                  {folderFiles.map((file) => {
                    const active = file.path === selectedFile?.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => {
                          setSelectedPath(file.path);
                          setCopied(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#0B1F3A] text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileCode2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
                          <span className="truncate">{file.name}</span>
                        </span>
                        <span className={`text-[11px] tabular-nums shrink-0 ${active ? 'text-blue-200' : 'text-slate-400'}`}>
                          {file.lines}L
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 space-y-6">
          {selectedFile && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
                <div className="min-w-0">
                  <div className="text-sm font-mono font-semibold text-[#0B1F3A] truncate">
                    campus-complaint-system/{selectedFile.path}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {selectedFile.lines} lines
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy File
                    </>
                  )}
                </button>
              </div>
              <pre className="p-5 text-xs leading-relaxed font-mono text-slate-800 bg-white overflow-x-auto max-h-[520px] overflow-y-auto m-0">
                <code>{selectedFile.content}</code>
              </pre>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Terminal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0B1F3A]">1. Deploy to XAMPP htdocs</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Place <code className="font-mono">campus-complaint-system/</code> inside{' '}
                  <code className="font-mono">htdocs/</code>, start Apache &amp; MySQL in XAMPP Control Panel, then open{' '}
                  <code className="font-mono">http://localhost/campus-complaint-system/</code>.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0B1F3A]">2. Import MySQL Schema</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Open <code className="font-mono">http://localhost/phpmyadmin</code> and import{' '}
                  <code className="font-mono">database/campus_complaint_system.sql</code> to create{' '}
                  <code className="font-mono">students</code>, <code className="font-mono">complaints</code>, and <code className="font-mono">admin</code>.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
