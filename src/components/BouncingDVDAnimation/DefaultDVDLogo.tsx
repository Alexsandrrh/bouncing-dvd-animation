import { type CSSProperties } from 'react';
import { DEFAULT_DVD_LOGO_URL } from '@lib/constants';

export function DefaultDVDLogo() {
  // Wikimedia PNG используется как маска: форма остаётся настоящим DVD-логотипом,
  // а цвет можно менять обычным CSS currentColor при столкновениях.
  return (
    <span
      className="bouncing-dvd-animation__mark"
      aria-hidden="true"
      style={{
        '--bouncing-dvd-animation-default-logo-url': `url("${DEFAULT_DVD_LOGO_URL}")`,
      } as CSSProperties}
    />
  );
}
