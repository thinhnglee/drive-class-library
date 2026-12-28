import type { CSSProperties, ReactNode } from 'react';
import { config, DEFAULTS, mix } from '../../lib/config.ts';
import Footer from './Footer.tsx';
import './student.css';

// The default color and its shades are in student.css.
const colors = config.color === DEFAULTS.color ? undefined : {
  '--accent': config.color,
  '--accent-dark': mix(config.color, 0.8, 0),
  '--accent-subtle': mix(config.color, 0.08, 255),
} as CSSProperties;

export default function Shell({ children }: { children: ReactNode }) {
  return <div className="library" style={colors}>{children}<Footer /></div>;
}
