import Image from 'next/image';

export default function Brand({ compact = false }) {
  return (
    <div className="brand">
      <Image
        className={compact ? 'brand-logo brand-logo-compact' : 'brand-logo'}
        src="/assets/sweety-logo.svg"
        alt="Sweety"
        width={64}
        height={64}
        unoptimized
      />
    </div>
  );
}
