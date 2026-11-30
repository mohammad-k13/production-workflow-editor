import { useRef, useState } from 'react';
import type { WorkflowId } from './api/workflows.ts';
import { MouseGlowBackground } from './components/ui/MouseGlowBackground.tsx';
import { WorkflowEditor } from './editor/WorkflowEditor.tsx';

type Pane = { key: number; workflowId: WorkflowId };
const initialPanes: Pane[] = [{ key: 1, workflowId: 'example' }];

export function App() {
  const [panes, setPanes] = useState(initialPanes);
  const [split, setSplit] = useState(50);
  const [choosing, setChoosing] = useState(false);
  const [menuAbove, setMenuAbove] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [collapsed, setCollapsed] = useState<number | null>(null);
  const nextKey = useRef(2);
  const workspace = useRef<HTMLDivElement>(null);
  const addPaneButton = useRef<HTMLButtonElement>(null);

  function addPane(workflowId: WorkflowId) {
    if (panes.length > 1) return;
    setPanes((current) => [...current, { key: nextKey.current++, workflowId }]);
    setSplit(50);
    setCollapsed(null);
    setChoosing(false);
  }

  function resize(clientX: number) {
    const box = workspace.current?.getBoundingClientRect();
    if (!box) return;
    const next = Math.max(0, Math.min(100, ((clientX - box.left) / box.width) * 100));
    const threshold = Math.min(50, 5 * window.innerWidth / box.width);
    setSplit(next);
    setCollapsed(next <= threshold ? panes[0].key : next >= 100 - threshold ? panes[1].key : null);
  }

  return (
    <main className="ascii-page" aria-label="Production workflow editor">
      <section className="glass-panel" aria-label="Workflow editor">
        <MouseGlowBackground />
        <div ref={workspace} className={`workflow-workspace${panes.length === 2 ? ' workflow-workspace--split' : ''}${resizing ? ' workflow-workspace--resizing' : ''}${collapsed === panes[0]?.key ? ' workflow-workspace--collapse-first' : ''}${collapsed === panes[1]?.key ? ' workflow-workspace--collapse-second' : ''}`} style={panes.length === 2 ? { '--split': `${split}%` } as React.CSSProperties : undefined}>
          {panes.map((pane, index) => (
            <div key={pane.key} className={`workflow-pane${collapsed === pane.key ? ' workflow-pane--collapsed' : ''}`} aria-label={`Workflow pane ${index + 1}`}>
              {collapsed === pane.key && <button className="pane-restore" type="button" onClick={() => { setCollapsed(null); setSplit(50); }}>Restore workflow pane</button>}
              <WorkflowEditor
                initialWorkflowId={pane.workflowId}
                occupiedWorkflowId={panes.find((other) => other.key !== pane.key)?.workflowId}
                onWorkflowChange={(id) => setPanes((current) => current.map((item) => item.key === pane.key ? { ...item, workflowId: id } : item))}
                onClose={() => { setPanes((current) => current.filter((item) => item.key !== pane.key)); setCollapsed(null); setSplit(50); }}
                canClose={panes.length > 1}
              />
            </div>
          ))}
          {panes.length === 2 ? <div className="pane-divider" role="separator" aria-label="Resize workflow panes" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={collapsed === panes[0]?.key ? 0 : collapsed === panes[1]?.key ? 100 : Math.round(split)} tabIndex={0} onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.focus();
            window.getSelection()?.removeAllRanges();
            setResizing(true);
            resize(event.clientX);
          }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) { event.preventDefault(); resize(event.clientX); } }} onPointerUp={() => setResizing(false)} onPointerCancel={() => setResizing(false)} onLostPointerCapture={() => setResizing(false)} onKeyDown={(event) => {
            const delta = event.key === 'ArrowLeft' ? -5 : event.key === 'ArrowRight' ? 5 : 0;
            if (!delta) return;
            event.preventDefault();
            const next = Math.max(0, Math.min(100, split + delta));
            setSplit(next);
            const box = workspace.current?.getBoundingClientRect();
            const threshold = box ? Math.min(50, 5 * window.innerWidth / box.width) : 5;
            setCollapsed(next <= threshold ? panes[0].key : next >= 100 - threshold ? panes[1].key : null);
          }} /> : <div className="add-pane-wrap"><button ref={addPaneButton} className="add-pane" type="button" aria-expanded={choosing} onClick={() => {
            if (choosing) { setChoosing(false); return; }
            const bottomSpace = window.innerHeight - (addPaneButton.current?.getBoundingClientRect().bottom ?? 0);
            setMenuAbove(bottomSpace < 64);
            setChoosing(true);
          }}>+ Open side by side</button>{choosing && <div className={`add-pane-menu${menuAbove ? ' add-pane-menu--above' : ''}`} role="group" aria-label="Choose workflow to open">{(['example', 'large'] as WorkflowId[]).filter((id) => id !== panes[0].workflowId).map((id) => <button key={id} type="button" onClick={() => addPane(id)}>{id === 'example' ? 'Example workflow' : 'Large workflow'}</button>)}</div>}</div>}
        </div>
        <div className="glass-surface" aria-hidden="true" />
      </section>
    </main>
  );
}
