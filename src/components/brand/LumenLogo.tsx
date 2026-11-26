import { LUMEN_TAGLINE, LUMEN_WORDMARK } from './lumen-paths';

/**
 * Lumen "16c Wander" logo. The gold square visits each open square in turn,
 * then returns home (4.4 s loop); it stays still when reduced motion is on.
 * `tone`: 'dark' for dark backgrounds (sidebar, sign-in), 'light' for light ones.
 */
const TONES = {
  light: { empty: '#E7EDF3', word: '#01122E', tag: '#5B6478' },
  dark: { empty: '#1F3358', word: '#FFFFFF', tag: '#8E9AB3' },
} as const;

interface LumenLogoProps {
  variant?: 'horizontal' | 'mark';
  tone?: keyof typeof TONES;
  animated?: boolean;
  className?: string;
  /** Accessible name; pass '' when the logo is decorative. */
  title?: string;
}

function Mark({ tone, animated, transform }: { tone: keyof typeof TONES; animated: boolean; transform: string }) {
  const e = TONES[tone].empty;
  const cells: [number, number, string][] = [
    [14, 14, '#73CEEA'], [14, 39, '#6D9FD5'], [14, 64, '#6D9FD5'],
    [39, 14, e], [39, 39, e], [39, 64, '#A9CF37'],
    [64, 14, e], [64, 39, e], [64, 64, '#A9CF37'],
  ];
  return (
    <g transform={transform}>
      {cells.map(([x, y, fill]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="22" height="22" rx="7" fill={fill} />
      ))}
      <rect className={animated ? 'lumen-gold' : undefined} x="64" y="14" width="22" height="22" rx="7" fill="#E3BA37" />
    </g>
  );
}

export function LumenLogo({ variant = 'horizontal', tone = 'light', animated = true, className, title }: LumenLogoProps) {
  const label = title ?? (variant === 'mark' ? 'Lumen' : 'Lumen by Project Accountants');
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  if (variant === 'mark') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" className={className} {...a11y}>
        <Mark tone={tone} animated={animated} transform="translate(-14 -14)" />
      </svg>
    );
  }
  const t = TONES[tone];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1146 312" className={className} {...a11y}>
      <Mark tone={tone} animated={animated} transform="translate(48 48) scale(2.995) translate(-14 -14)" />
      <path d={LUMEN_WORDMARK} fill={t.word} />
      <path d={LUMEN_TAGLINE} fill={t.tag} />
    </svg>
  );
}
