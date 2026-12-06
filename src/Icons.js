import React from 'react';

function Svg({ children, size = 20, filled = false, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ---------- UI icons ---------- */

export const SearchIcon = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Svg>
);

export const UserIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></Svg>
);

export const BellIcon = (p) => (
  <Svg {...p}>
    <path d="M18 9a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </Svg>
);

export const CartIcon = (p) => (
  <Svg {...p}>
    <circle cx="9" cy="20" r="1.6" />
    <circle cx="17" cy="20" r="1.6" />
    <path d="M3 3h2l2.6 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 7H6" />
  </Svg>
);

export const ChevronDownIcon = (p) => (<Svg {...p} size={p.size || 16}><path d="m6 9 6 6 6-6" /></Svg>);
export const ChevronRightIcon = (p) => (<Svg {...p} size={p.size || 16}><path d="m9 6 6 6-6 6" /></Svg>);
export const ArrowRightIcon = (p) => (<Svg {...p}><path d="M4 12h16" /><path d="m13 5 7 7-7 7" /></Svg>);
export const ArrowLeftIcon = (p) => (<Svg {...p}><path d="M20 12H4" /><path d="m11 5-7 7 7 7" /></Svg>);
export const ArrowUpIcon = (p) => (<Svg {...p}><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></Svg>);

export const MapPinIcon = (p) => (
  <Svg {...p}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></Svg>
);

export const TruckIcon = (p) => (
  <Svg {...p}>
    <path d="M14 17V7a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1" />
    <path d="M14 8h3.6a1 1 0 0 1 .8.4l2.4 3.2a1 1 0 0 1 .2.6V16a1 1 0 0 1-1 1h-1" />
    <circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" />
    <path d="M9 17h6" />
  </Svg>
);

export const ShieldIcon = (p) => (
  <Svg {...p}>
    <path d="M12 22s8-4 8-10V6l-8-3-8 3v6c0 6 8 10 8 10Z" />
    <path d="m9 11.5 2.2 2.5L15 9" />
  </Svg>
);

export const CheckIcon = (p) => (<Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>);

export const CheckCircleIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="m8.5 12.2 2.3 2.3 4.7-4.7" /></Svg>
);

export const XIcon = (p) => (<Svg {...p} size={p.size || 16}><path d="M18 6 6 18M6 6l12 12" /></Svg>);

export const TrashIcon = (p) => (
  <Svg {...p}>
    <path d="M3 6h18" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Svg>
);

export const StarIcon = (p) => (
  <Svg {...p} filled>
    <path d="M12 2.5l2.94 5.95 6.57.96-4.75 4.63 1.12 6.54L12 17.5l-5.88 3.08 1.12-6.54L2.49 9.41l6.57-.96L12 2.5Z" />
  </Svg>
);

export const TagIcon = (p) => (
  <Svg {...p}>
    <path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
    <circle cx="7.5" cy="7.5" r="1.4" />
  </Svg>
);

export const CreditCardIcon = (p) => (
  <Svg {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /><path d="M6 15h4" /></Svg>
);

export const ClockIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
);

export const RotateIcon = (p) => (
  <Svg {...p}>
    <path d="M3 4v6h6" />
    <path d="M3.5 13a8.5 8.5 0 1 0 2-6.4L3 10" />
  </Svg>
);

export const InfoIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 16v-5" /><path d="M12 8h.01" /></Svg>
);

export const ZapIcon = (p) => (
  <Svg {...p} filled><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" /></Svg>
);

export const ChatIcon = (p) => (
  <Svg {...p}>
    <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
  </Svg>
);

export const SendIcon = (p) => (
  <Svg {...p}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></Svg>
);

export const HeartIcon = ({ filled = false, ...props }) => (
  <Svg {...props} filled={filled}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z" />
  </Svg>
);

/* ---------- Shopping Bag brand mark (matches the favicon) ---------- */

export const BagLogoIcon = ({ size = 20, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* Handle */}
    <path
      d="M7 8.5 V5.5 a5 5 0 0 1 10 0 V8.5"
      stroke="#0e1c2e"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Bag body — large, fills the viewBox */}
    <rect x="4.5" y="7.5" width="15" height="15" rx="3.5" fill="url(#bagMarkGrad)"/>
    <defs>
      <linearGradient id="bagMarkGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fbbf24"/>
        <stop offset="1" stop-color="#f59e0b"/>
      </linearGradient>
    </defs>
    {/* Smile */}
    <path
      d="M7.5 13 Q12 16.5 16.5 13"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="16.5" cy="13" r="1" fill="#ffffff"/>
  </svg>
);

export const LockIcon = (p) => (
  <Svg {...p}><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Svg>
);

/* ---------- Category icons (product placeholders) ---------- */

export const ShirtIcon = (p) => (
  <Svg {...p}>
    <path d="M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.3 2.2l.6 3.5a1 1 0 0 0 1 .8H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.1a1 1 0 0 0 1-.8l.6-3.5a2 2 0 0 0-1.3-2.2Z" />
  </Svg>
);

export const HeadphonesIcon = (p) => (
  <Svg {...p}>
    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
    <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z" />
  </Svg>
);

export const PhoneIcon = (p) => (
  <Svg {...p}><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M11 18.5h2" /></Svg>
);

export const PotIcon = (p) => (
  <Svg {...p}>
    <path d="M3 8h18" />
    <path d="M5 8v9a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V8" />
    <path d="M9 5h6" /><path d="M12 5V3" />
  </Svg>
);

export const BallIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M4.3 6.2c4.6 3.1 10.8 3.1 15.4 0" />
    <path d="M4.3 17.8c4.6-3.1 10.8-3.1 15.4 0" />
  </Svg>
);

export const BoxIcon = (p) => (
  <Svg {...p}>
    <path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
  </Svg>
);

/* ---------- Brand logo (shopping bag + lightning bolt) ---------- */

export const HubLogoIcon = ({ size = 20, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* bag */}
    <rect x="5" y="7.5" width="14" height="13" rx="2.6" fill="#ffffff" />
    <path
      d="M8.6 7.5 V6.2 a3.4 3.4 0 0 1 6.8 0 v1.3"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* bolt */}
    <polygon points="12.5,9.5 7.5,15.5 12,15.5 11.5,19.5 16.5,13.5 12,13.5" fill="#0e1c2e" />
  </svg>
);

/* ---------- Social icons ---------- */

export const FacebookIcon = (p) => (
  <Svg {...p}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" /></Svg>
);

export const InstagramIcon = (p) => (
  <Svg {...p}>
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
    <path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4Z" />
    <path d="M17.5 6.5h.01" />
  </Svg>
);

export const TwitterIcon = (p) => (
  <Svg {...p}><path d="M4 4l16 16" /><path d="M20 4 4 20" /></Svg>
);

export const YoutubeIcon = (p) => (
  <Svg {...p}>
    <rect x="2.5" y="5" width="19" height="14" rx="4" />
    <path d="m10 9.5 5 2.5-5 2.5Z" />
  </Svg>
);
