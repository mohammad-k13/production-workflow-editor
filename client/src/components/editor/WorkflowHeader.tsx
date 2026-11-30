import type { WorkflowId, WorkflowMetadata } from '../../api/workflows.ts';
import { WorkflowActionButtons, type WorkflowActions } from './WorkflowToolbar.tsx';
import { WorkflowPicker } from '../WorkflowPicker.tsx';

type WorkflowHeaderProps = {
  workflows: WorkflowMetadata[];
  workflowId: WorkflowId;
  canSwitch: boolean;
  saveStatus: string;
  onSwitch: (id: WorkflowId) => void;
  onClose: () => void;
  canClose: boolean;
  actions: WorkflowActions;
};

export function WorkflowHeader({ workflows, workflowId, canSwitch, saveStatus, onSwitch, onClose, canClose, actions }: WorkflowHeaderProps) {
  return (
    <header className="editor-header">
      <div className="editor-brand">
        <span className="editor-brand__mark" aria-hidden="true">P</span>
        <div><strong>Production flow</strong><span>Workflow editor</span></div>
      </div>
      <WorkflowPicker
        workflows={workflows}
        selectedId={workflowId}
        disabled={!canSwitch || !workflows.length}
        onSelect={onSwitch}
      />
      <div className="header-actions">
        <span className="save-state" role="status" data-saved={saveStatus === 'All changes saved'}>
          <i aria-hidden="true" />{saveStatus}
        </span>
        <details className="header-action-menu">
          <summary aria-label="Workflow actions">☰</summary>
          <div className="header-action-menu__items" onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('button')) event.currentTarget.parentElement?.removeAttribute('open');
          }}><WorkflowActionButtons {...actions} /></div>
        </details>
        {canClose && <button type="button" className="pane-close" aria-label="Close workflow pane" onClick={onClose}>×</button>}
      </div>
    </header>
  );
}
