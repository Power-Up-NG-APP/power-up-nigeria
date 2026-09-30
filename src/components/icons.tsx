import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (props: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  width: 24,
  height: 24,
  ...props,
});

export function BoltIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M13.4 2.5 5.8 13.1a.6.6 0 0 0 .49.95h4.05l-1.2 7.24a.35.35 0 0 0 .62.27l7.72-10.68a.6.6 0 0 0-.49-.95h-4.06l1.06-7.16a.35.35 0 0 0-.6-.27Z" />
    </svg>
  );
}

export function KeypadIcon(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="2.8" width="16" height="18.4" rx="2.6" />
      <path d="M7.4 6.4h9.2v3.2H7.4z" />
      <circle cx="8.4" cy="13.2" r=".9" />
      <circle cx="12" cy="13.2" r=".9" />
      <circle cx="15.6" cy="13.2" r=".9" />
      <circle cx="8.4" cy="17.4" r=".9" />
      <circle cx="12" cy="17.4" r=".9" />
      <circle cx="15.6" cy="17.4" r=".9" />
    </svg>
  );
}

export function TransformerIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M6 3h12l-2 5H8L6 3Z" />
      <path d="M8 8v3l-2 2v5h12v-5l-2-2V8" />
      <path d="M12 12.5 10.6 15h2.6L11.8 18" />
      <path d="M4 21h16" />
    </svg>
  );
}

export function BandBadgeIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.6 20 6v6.2c0 4.1-3.2 7.4-8 9.2-4.8-1.8-8-5.1-8-9.2V6l8-3.4Z" />
      <path d="M9.6 14.4 12 8.6l2.4 5.8M10.4 12.6h3.2" />
    </svg>
  );
}

export function MeterBoxIcon(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="3.2" y="4" width="17.6" height="16" rx="2.4" />
      <circle cx="12" cy="10.4" r="3.2" />
      <path d="M12 8.8v1.6l1.4.9" />
      <path d="M7 16.6h10" />
    </svg>
  );
}

export function ReceiptShieldIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.4 19.2 5v6.6c0 4.2-3 7.9-7.2 10-4.2-2.1-7.2-5.8-7.2-10V5L12 2.4Z" />
      <path d="M8.8 9.2h6.4M8.8 12.4h6.4M8.8 15.6h3.6" />
    </svg>
  );
}

export function PopeCrestIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.2 20.4 6v6c0 4.4-3.4 8.2-8.4 9.8C7 20.2 3.6 16.4 3.6 12V6L12 2.2Z" />
      <path d="M9.4 16.6V8.4h2.8a2.6 2.6 0 0 1 0 5.2H9.4" />
      <path d="M14.4 11.6h2.2" />
    </svg>
  );
}

export function HomeIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-4.4v-5.6H9.4V21H5a1 1 0 0 1-1-1v-9.4Z" />
    </svg>
  );
}

export function SparkIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.2l1.7 4.6 4.6 1.7-4.6 1.7L12 15.8l-1.7-4.6L5.7 9.5l4.6-1.7L12 3.2Z" />
      <path d="M18.4 16.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
    </svg>
  );
}

export function GearIcon(props: P) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 2.8v2.4M12 18.8v2.4M4.5 7.6l2.1 1.2M17.4 15.2l2.1 1.2M4.5 16.4l2.1-1.2M17.4 8.8l2.1-1.2" />
    </svg>
  );
}

export function CopyIcon(props: P) {
  return (
    <svg {...base(props)}>
      <rect x="9" y="9" width="11" height="11" rx="2.2" />
      <path d="M15 5.6A2.6 2.6 0 0 0 12.4 3H6.2A2.2 2.2 0 0 0 4 5.2v6.2A2.6 2.6 0 0 0 6.6 14" />
    </svg>
  );
}

export function ChevronIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M9.4 5.6 15.8 12l-6.4 6.4" />
    </svg>
  );
}

export function TrashIcon(props: P) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 7.2h15M9.2 3.8h5.6l1 3.4H8.2l1-3.4Z" />
      <path d="m7 7.2.8 12.2h8.4L17 7.2M10 10.5v5.8M14 10.5v5.8" />
    </svg>
  );
}
