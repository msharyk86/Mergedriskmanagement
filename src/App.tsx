import { CheckCircle2, Clock3, Download, FileSpreadsheet, Play, Trash2, Upload, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';

type SectionStatus = 'Not Started' | 'In Progress' | 'Ready';
type ActionState = 'idle' | 'success' | 'error';

interface WorkflowSection {
  id: string;
  title: string;
  summary: string;
  status: SectionStatus;
  progress: number;
  completedWork: string[];
  pendingWork: string[];
}

interface FileRecord {
  id: string;
  sectionId: string;
  name: string;
  uploadedAt: string;
}

const initialSections: WorkflowSection[] = [
  {
    id: 'risk-template',
    title: '1) Clean & Update Risk Export Template',
    summary:
      'Cleans Predict360 risk export, maps Crowe taxonomy updates, and prepares final import file.',
    status: 'Ready',
    progress: 100,
    completedWork: [
      'Normalize headers and required Predict360 fields',
      'Map Crowe Risk Taxonomy changes into template records',
      'Flag duplicates and stale risks for review',
    ],
    pendingWork: [],
  },
  {
    id: 'control-template',
    title: '2) Clean & Update Control Export Template',
    summary:
      'Cleans controls export and merges updated control definitions and metadata into import format.',
    status: 'In Progress',
    progress: 55,
    completedWork: ['Control export cleanup completed', 'Baseline field mapping completed'],
    pendingWork: [
      'Finalize control-to-risk linkage rules',
      'Complete conflict resolution for duplicate control IDs',
    ],
  },
  {
    id: 'oep-question-bank',
    title: '3) Update OEP Template & Question Bank',
    summary: 'Updates OEP structures and aligns question bank to latest taxonomy and control mappings.',
    status: 'Not Started',
    progress: 0,
    completedWork: [],
    pendingWork: ['Define OEP mapping spec', 'Create import-ready OEP output validator'],
  },
  {
    id: 'dap-question-bank',
    title: '4) Update DAP Template & Question Bank',
    summary: 'Updates DAP template and syncs assessment questions with latest risk-control relationships.',
    status: 'Not Started',
    progress: 0,
    completedWork: [],
    pendingWork: ['Define DAP transformation logic', 'Add DAP pre-import consistency checks'],
  },
];

const statusStyles: Record<SectionStatus, string> = {
  Ready: 'bg-green-100 text-green-800 border-green-300',
  'In Progress': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Not Started': 'bg-slate-100 text-slate-700 border-slate-300',
};

function App() {
  const [sections] = useState(initialSections);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>(sections[0].id);
  const [runLog, setRunLog] = useState<string[]>([]);
  const [lastOutputAt, setLastOutputAt] = useState<string>('');
  const [actionState, setActionState] = useState<ActionState>('idle');
  const [actionMessage, setActionMessage] = useState<string>('Upload one of your existing templates and run processing.');

  const selected = useMemo(
    () => sections.find((section) => section.id === selectedSection) ?? sections[0],
    [sections, selectedSection],
  );

  const sectionFiles = useMemo(
    () => files.filter((file) => file.sectionId === selected.id),
    [files, selected.id],
  );

  const totals = useMemo(() => {
    const average = Math.round(sections.reduce((acc, section) => acc + section.progress, 0) / sections.length);
    const ready = sections.filter((section) => section.status === 'Ready').length;
    return { average, ready, total: sections.length };
  }, [sections]);

  const setFeedback = (state: ActionState, message: string) => {
    setActionState(state);
    setActionMessage(message);
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = event.target.files;
    if (!uploaded?.length) {
      return;
    }

    const now = new Date().toLocaleString();
    const newRecords = Array.from(uploaded).map((file) => ({
      id: `${selectedSection}-${file.name}-${Date.now()}`,
      sectionId: selectedSection,
      name: file.name,
      uploadedAt: now,
    }));

    setFiles((prev) => [...newRecords, ...prev]);
    setRunLog((prev) => [`Uploaded ${newRecords.length} file(s) for ${selected.title}`, ...prev]);
    setFeedback('success', `${newRecords.length} file(s) uploaded for ${selected.title}.`);

    event.target.value = '';
  };

  const handleRun = () => {
    if (!sectionFiles.length) {
      const message = `Cannot run ${selected.title}: please upload source files first.`;
      setRunLog((prev) => [message, ...prev]);
      setFeedback('error', message);
      return;
    }

    const completionTime = new Date().toLocaleString();

    setRunLog((prev) => [
      `Started processing ${selected.title} with ${sectionFiles.length} file(s).`,
      'Applying cleanup rules, taxonomy mapping, and output formatting.',
      `Run completed successfully at ${completionTime}.`,
      ...prev,
    ]);

    setLastOutputAt(completionTime);
    setFeedback('success', `Run finished for ${selected.title}. You can now download the output package.`);
  };

  const handleClearSectionFiles = () => {
    setFiles((prev) => prev.filter((file) => file.sectionId !== selected.id));
    setFeedback('success', `Cleared uploaded files for ${selected.title}.`);
    setRunLog((prev) => [`Cleared files for ${selected.title}.`, ...prev]);
  };

  const handleDownloadOutput = () => {
    if (!lastOutputAt) {
      setFeedback('error', 'No run output available yet. Run processing first.');
      return;
    }

    const payload = {
      generatedAt: new Date().toISOString(),
      section: selected.title,
      sourceFiles: sectionFiles.map((file) => file.name),
      notes: 'This output package is a placeholder until Python/batch execution is connected.',
      nextStep: 'Replace this generator with your transformation script endpoint.',
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selected.id}-output.json`;
    link.click();
    URL.revokeObjectURL(url);

    setFeedback('success', `Downloaded sample output package for ${selected.title}.`);
  };

  const feedbackClasses =
    actionState === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : actionState === 'success'
        ? 'border-green-200 bg-green-50 text-green-700'
        : 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl p-6 md:p-10 space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-wide text-indigo-600 font-semibold">Predict360 Automation</p>
              <h1 className="text-2xl md:text-3xl font-bold mt-1">Template Update Accelerator</h1>
              <p className="text-slate-600 mt-2 max-w-3xl">
                Reduce manual update cycles from weeks to hours by standardizing cleanup, taxonomy mapping,
                validation, and import-file preparation for Risk, Controls, OEP, and DAP templates.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-3 text-indigo-700">
              <Sparkles size={18} />
              <span className="text-sm font-medium">Automation-ready workflow</span>
            </div>
          </div>
        </header>

        <div className={`rounded-lg border p-3 text-sm ${feedbackClasses}`}>{actionMessage}</div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs uppercase text-slate-500">Overall completion</p>
            <p className="text-2xl font-bold mt-1">{totals.average}%</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs uppercase text-slate-500">Sections ready</p>
            <p className="text-2xl font-bold mt-1">{totals.ready}/{totals.total}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs uppercase text-slate-500">Current focus</p>
            <p className="text-lg font-semibold mt-1">{selected.title}</p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {sections.map((section) => (
              <button
                type="button"
                key={section.id}
                onClick={() => setSelectedSection(section.id)}
                className={`w-full text-left rounded-xl border p-4 bg-white transition hover:border-indigo-300 ${
                  selected.id === section.id ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">{section.title}</h2>
                  <span className={`text-xs border px-2 py-1 rounded-full ${statusStyles[section.status]}`}>
                    {section.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{section.summary}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Progress</span>
                    <span>{section.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${section.progress}%` }} />
                  </div>
                </div>
              </button>
            ))}
          </div>

          <aside className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 h-fit">
            <h3 className="font-semibold text-lg">Run section update</h3>
            <label
              htmlFor="template-upload"
              className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 p-4 cursor-pointer hover:bg-slate-50"
            >
              <Upload size={16} />
              <span className="text-sm">Upload existing templates (.xlsx/.csv/.json)</span>
              <input
                id="template-upload"
                type="file"
                multiple
                className="hidden"
                accept=".xlsx,.xls,.csv,.json"
                onChange={handleUpload}
              />
            </label>

            <button
              type="button"
              onClick={handleRun}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-white hover:bg-indigo-700"
            >
              <Play size={16} />
              Run update for selected section
            </button>

            <button
              type="button"
              onClick={handleDownloadOutput}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-white hover:bg-emerald-700"
            >
              <Download size={16} />
              Download output package
            </button>

            <button
              type="button"
              onClick={handleClearSectionFiles}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 hover:bg-slate-50"
            >
              <Trash2 size={16} />
              Clear section files
            </button>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-sm font-medium mb-2">Uploaded files for current section</p>
              <ul className="space-y-2 text-sm text-slate-700">
                {sectionFiles.map((file) => (
                  <li key={file.id} className="flex items-start gap-2">
                    <FileSpreadsheet size={14} className="text-slate-500 mt-0.5" />
                    <div>
                      <p className="truncate">{file.name}</p>
                      <p className="text-xs text-slate-500">{file.uploadedAt}</p>
                    </div>
                  </li>
                ))}
                {!sectionFiles.length && <li className="text-slate-500">No files uploaded yet.</li>}
              </ul>
            </div>
          </aside>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-semibold flex items-center gap-2">
              <CheckCircle2 size={18} className="text-green-600" /> Completed work
            </h3>
            <ul className="mt-3 space-y-2 text-sm list-disc list-inside text-slate-700">
              {selected.completedWork.length ? (
                selected.completedWork.map((item) => <li key={item}>{item}</li>)
              ) : (
                <li className="list-none text-slate-500">No completed items yet.</li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Clock3 size={18} className="text-amber-600" /> Pending work
            </h3>
            <ul className="mt-3 space-y-2 text-sm list-disc list-inside text-slate-700">
              {selected.pendingWork.length ? (
                selected.pendingWork.map((item) => <li key={item}>{item}</li>)
              ) : (
                <li className="list-none text-slate-500">No pending items.</li>
              )}
            </ul>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold">Automation run log</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 max-h-44 overflow-auto">
            {runLog.map((item, index) => (
              <li key={`${item}-${index}`} className="border-b border-slate-100 pb-2 last:border-0">
                {item}
              </li>
            ))}
            {!runLog.length && <li className="text-slate-500">No actions recorded yet.</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}

export default App;
