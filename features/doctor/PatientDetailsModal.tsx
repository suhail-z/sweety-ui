import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Modal from '../../components/Modal';
import type { Patient } from './api/doctorApi';
import PatientDetailsTab from './tabs/PatientDetailsTab';
import PatientReadingsTab from './tabs/PatientReadingsTab';
import PatientReportsTab from './tabs/PatientReportsTab';

const tabs = ['Details', 'Glucose records', 'Reports'];
const panels = [PatientDetailsTab, PatientReadingsTab, PatientReportsTab];

export default function PatientDetailsModal({ patient, open, onClose, afterClose }: {
  patient: Patient; open: boolean; onClose: () => void; afterClose: () => void;
}) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState([0]);
  function select(index: number) {
    setActive(index);
    setVisited(current => current.includes(index) ? current : [...current, index]);
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
      Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  }

  return (
    <Modal size="xl" open={open} footer={null} title={patient.fullName} onCancel={onClose} afterClose={afterClose}>
      <div className="patient-tabs" role="tablist" aria-label="Patient information">
        {tabs.map((tab, index) => <button key={tab} type="button" role="tab" id={`${id}-tab-${index}`}
          aria-controls={`${id}-panel-${index}`} aria-selected={active === index} tabIndex={active === index ? 0 : -1}
          ref={element => { buttons.current[index] = element; }} onClick={() => select(index)}
          onKeyDown={event => navigate(event, index)}>{tab}</button>)}
      </div>
      <div className="patient-modal-scroll">
        {panels.map((Panel, index) => <section key={tabs[index]} role="tabpanel" id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`} hidden={active !== index} tabIndex={0}>
          {open && visited.includes(index) && <Panel patientId={patient.id} />}
        </section>)}
      </div>
    </Modal>
  );
}
