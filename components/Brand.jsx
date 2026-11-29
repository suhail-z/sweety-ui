export default function Brand({ compact = false }) {
  return (
    <div className="brand">
      <span aria-hidden={compact ? undefined : true} aria-label={compact ? 'Sweety' : undefined}
        role={compact ? 'img' : undefined}>S</span>
      {!compact && 'Sweety'}
    </div>
  );
}
