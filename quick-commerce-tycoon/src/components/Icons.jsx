import React from 'react'

const P = ({ d }) => <path d={d} />

const shapes = {
  sprout: <><P d="M12 22v-8" /><P d="M12 14c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6Z" /><P d="M12 17c0-2.8-2.2-5-5-5 0 2.8 2.2 5 5 5Z" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><P d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><P d="M3 12h18" /></>,
  flame: <P d="M12 22c4 0 7-2.8 7-6.6 0-4.4-4.2-6.3-4-11.4-2.5 1.2-4 3.4-4 5.6 0 1.3-.6 2.1-1.4 2.1-1 0-1.6-1-1.5-2.3C6.3 11.1 5 13.2 5 15.4 5 19.2 8 22 12 22Z" />,
  layers: <><P d="m12 3 9 5-9 5-9-5 9-5Z" /><P d="m3 12 9 5 9-5" /><P d="m3 17 9 5 9-5" /></>,
  zap: <P d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  calculator: <><rect x="4" y="2" width="16" height="20" rx="2" /><rect x="7" y="5" width="10" height="4" rx="1" /><P d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" /></>,
  alert: <><P d="M12 3 2 20h20L12 3Z" /><P d="M12 9v5" /><P d="M12 17h.01" /></>,
  trending: <><P d="m3 17 6-6 4 4 8-8" /><P d="M15 7h6v6" /></>,
  box: <><P d="m12 2 9 5v10l-9 5-9-5V7l9-5Z" /><P d="m3 7 9 5 9-5" /><P d="M12 12v10" /></>,
  warehouse: <><P d="M3 21V8l9-5 9 5v13" /><P d="M3 21h18" /><P d="M7 21v-7h10v7" /><P d="M7 17h10" /></>,
  bike: <><circle cx="5.5" cy="17.5" r="3.5" /><circle cx="18.5" cy="17.5" r="3.5" /><P d="M15 6h3l2 5" /><P d="M9 17.5 12 9l3 8.5" /><P d="M12 9H9" /></>,
  megaphone: <><P d="M3 11v2a2 2 0 0 0 2 2h2l3 5h3l-2-5h1l8 4V5l-8 4H5a2 2 0 0 0-2 2Z" /></>,
  code: <><P d="m8 8-4 4 4 4" /><P d="m16 8 4 4-4 4" /><P d="m13 5-2 14" /></>,
  rupee: <><P d="M6 4h12" /><P d="M6 9h12" /><P d="M15 4c0 4-3 5-6 5h-3l9 11" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><P d="M2.5 20a6.5 6.5 0 0 1 13 0" /><P d="M16 5a3.5 3.5 0 0 1 0 7" /><P d="M18 14.5a6 6 0 0 1 3.5 5.5" /></>,
  basket: <><P d="m5 9 2-6M12 3l-2 6M19 9l-2-6" /><P d="M3 9h18l-2 12H5L3 9Z" /><P d="M9 13v4M15 13v4" /></>,
  split: <><P d="M12 3v18" /><P d="M5 8v8M3 10l2-2 2 2M3 14l2 2 2-2" /><P d="M19 8v8M17 10l2-2 2 2M17 14l2 2 2-2" /></>,
  scale: <><P d="M12 3v18" /><P d="M5 21h14" /><P d="m4 7 8-3 8 3" /><P d="M4 7 2 13h4L4 7ZM20 7l-2 6h4l-2-6Z" /></>,
  fire: <P d="M12 22c4 0 7-2.8 7-6.6 0-4.4-4.2-6.3-4-11.4-2.5 1.2-4 3.4-4 5.6 0 1.3-.6 2.1-1.4 2.1-1 0-1.6-1-1.5-2.3C6.3 11.1 5 13.2 5 15.4 5 19.2 8 22 12 22Z" />,
  heart: <P d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8a5.2 5.2 0 0 0 0-7.4Z" />,
  refresh: <><P d="M20 11a8 8 0 1 0-2 6" /><P d="M20 4v7h-7" /></>,
  lever: <><P d="M6 21 18 4" /><circle cx="18" cy="4" r="2" /><P d="M4 21h6" /></>,
  book: <><P d="M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4V4Z" /><P d="M20 4h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3V4Z" /></>,
  shield: <><P d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5l-8-3Z" /><P d="m9 12 2 2 4-4" /></>,
  crown: <><P d="M3 8l4 4 5-7 5 7 4-4-2 12H5L3 8Z" /><P d="M5 20h14" /></>,
  arrowRight: <><P d="M4 12h16" /><P d="m14 6 6 6-6 6" /></>,
  arrowLeft: <><P d="M20 12H4" /><P d="m10 18-6-6 6-6" /></>,
  check: <P d="m4 12 5 5L20 6" />,
  x: <><P d="M5 5 19 19" /><P d="M19 5 5 19" /></>,
  plus: <><P d="M12 5v14" /><P d="M5 12h14" /></>,
  minus: <P d="M5 12h14" />,
  clock: <><circle cx="12" cy="12" r="9" /><P d="M12 7v5l3 2" /></>,
  play: <P d="m7 4 13 8-13 8V4Z" />,
  chart: <><P d="M4 20V4" /><P d="M4 20h16" /><rect x="7" y="11" width="3" height="6" /><rect x="12" y="7" width="3" height="10" /><rect x="17" y="13" width="3" height="4" /></>,
  info: <><circle cx="12" cy="12" r="9" /><P d="M12 11v5" /><P d="M12 8h.01" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><P d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  star: <P d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z" />,
  wallet: <><rect x="3" y="6" width="18" height="15" rx="2" /><P d="M3 10h18" /><P d="M16 15h2" /><P d="M6 6V4a2 2 0 0 1 2-2h9" /></>,
  truck: <><P d="M3 6h11v11H3z" /><P d="M14 10h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1" /><P d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /><P d="M10 21v-3h4v3" /></>,
  trash: <><P d="M4 7h16" /><P d="M9 7V4h6v3" /><P d="M6 7l1 14h10l1-14" /><P d="M10 11v6M14 11v6" /></>,
  swords: <><P d="m3 3 7 7" /><P d="m8 3 2 2-4 4-2-2 4-4Z" /><P d="M21 21l-7-7" /><P d="m16 21-2-2 4-4 2 2-4 4Z" /><P d="m14 8 5-5M14 8l-2-2M14 8l2 2M21 15l-5-5M21 15l-2-2M21 15l-2 2" /></>,
  chartDown: <><P d="M4 20V4M4 20h16" /><P d="m6 8 5 5 3-3 5 5" /><P d="M16 15h3v-3" /></>,
  percent: <><P d="M5 19 19 5" /><circle cx="7" cy="7" r="2" /><circle cx="17" cy="17" r="2" /></>,
  tag: <><P d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="8" cy="8" r="1" /></>,
  chevron: <P d="m6 9 6 6 6-6" />,
  trophy: <><P d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><P d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4" /><P d="M12 13v5M8 21h8M10 18h4" /></>,
  gift: <><rect x="3" y="9" width="18" height="12" rx="1" /><P d="M3 13h18M12 9v12" /><P d="M12 9C9 9 7 8 7 6a2 2 0 0 1 4 0c0 2 1 3 1 3Zm0 0c3 0 5-1 5-3a2 2 0 0 0-4 0c0 2-1 3-1 3Z" /></>,
  route: <><circle cx="5" cy="19" r="2" /><circle cx="19" cy="5" r="2" /><P d="M5 17V9a4 4 0 0 1 4-4h8" /><P d="m14 2 3 3-3 3" /></>,
  rotate: <><P d="M3 12a9 9 0 1 0 3-6.7" /><P d="M3 4v5h5" /></>,
  map: <><P d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><P d="M9 3v15M15 6v15" /></>,
  home: <><P d="m3 11 9-8 9 8" /><P d="M5 10v11h14V10" /><P d="M10 21v-6h4v6" /></>,
  sparkles: <><P d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" /><P d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  eye: <><P d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  wallet2: <><rect x="3" y="6" width="18" height="14" rx="2" /><P d="M3 10h18" /><circle cx="17" cy="15" r="1" /></>,
}

export function Icon({ name, size = 20, className = '', strokeWidth = 1.8, ...rest }) {
  const shape = shapes[name] || shapes.info
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {shape}
    </svg>
  )
}

export default Icon
