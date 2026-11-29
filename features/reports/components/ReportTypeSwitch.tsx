import { useRef, type KeyboardEvent } from 'react';
import { REPORT_OPTIONS, REPORT_PANEL_ID } from '../reports.constants';
import type { ReportType } from '../reports.types';

export default function ReportTypeSwitch({ type, onChange }: { type: ReportType; onChange: (type: ReportType) => void }) {
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = REPORT_OPTIONS.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
      case 'ArrowRight': next = index === last ? 0 : index + 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    tabs.current[next]?.focus();
    onChange(REPORT_OPTIONS[next].type);
  }

  return (
    <div className="report-switch" role="tablist" aria-label="Report type">
      {REPORT_OPTIONS.map((option, index) => (
        <button key={option.type} type="button" role="tab" id={`report-tab-${option.type}`}
          ref={element => { tabs.current[index] = element; }}
          aria-selected={option.type === type} aria-controls={REPORT_PANEL_ID}
          tabIndex={option.type === type ? 0 : -1}
          onClick={() => onChange(option.type)} onKeyDown={event => handleKey(event, index)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
