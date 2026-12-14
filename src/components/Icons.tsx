// Small inline SVG icons drawn for this app (no icon library), all using currentColor.
const base = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

export const PlusIcon = () => (<svg {...base}><path d="M8 3v10M3 8h10" /></svg>)
export const TrashIcon = () => (<svg {...base}><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" /></svg>)
export const BackIcon = () => (<svg {...base}><path d="M10 3 5 8l5 5" /></svg>)
export const PinIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'}><path d="M6 2.5h4l-.5 4 2 2v1H4.5v-1l2-2zM8 9.5V14" /></svg>
)
