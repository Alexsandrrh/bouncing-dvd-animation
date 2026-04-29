import { type CSSProperties, useCallback, useState } from 'react';
import { useBouncingAnimation } from '@hooks/useBouncingAnimation';
import {
  DEFAULT_LABEL,
  DEFAULT_LOGO_COLORS,
  DEFAULT_LOGO_WIDTH,
} from '@lib/constants';
import { DefaultDVDLogo } from '@components/bouncing-dvd-animation/default-dvd-logo';
import './bouncing-dvd-animation.css';

const ROOT_CLASS_NAME = 'bouncing-dvd-animation';
const LOGO_CLASS_NAME = 'bouncing-dvd-animation__logo';
const IMAGE_LOGO_CLASS_NAME =
  'bouncing-dvd-animation__logo bouncing-dvd-animation__logo--image';
const IMAGE_CLASS_NAME = 'bouncing-dvd-animation__image';

export type BouncingDVDAnimationProps = {
  /** Дополнительный CSS-класс корневого контейнера. */
  className?: string;
  /** Палитра дефолтного DVD-логотипа, переключается при столкновениях. */
  colors?: readonly string[];
  /** Множитель скорости при наведении. Значение 1 отключает ускорение. */
  hoverSpeedMultiplier?: number;
  /** Alt-текст пользовательской картинки. */
  imageAlt?: string;
  /** URL пользовательской картинки. Если не задан, используется дефолтный DVD-логотип. */
  imageSrc?: string;
  /** Доступное имя дефолтного DVD-логотипа. */
  label?: string;
  /** Ширина логотипа в пикселях. */
  logoWidth?: number;
  /** Базовая скорость движения в пикселях в секунду. */
  speed?: number;
  /** Inline-стили корневого контейнера. */
  style?: CSSProperties;
};

export function BouncingDVDAnimation({
  className,
  colors = DEFAULT_LOGO_COLORS,
  hoverSpeedMultiplier,
  imageAlt = 'Custom screensaver image',
  imageSrc,
  label = DEFAULT_LABEL,
  logoWidth = DEFAULT_LOGO_WIDTH,
  speed,
  style,
}: BouncingDVDAnimationProps) {
  // Компонент держит только React-состояние, влияющее на рендер.
  // Позиция, скорость и hover-инерция живут в useBouncingAnimation, чтобы RAF
  // не вызывал лишние перерисовки React на каждом кадре.
  const palette = colors.length > 0 ? colors : DEFAULT_LOGO_COLORS;
  const [colorIndex, setColorIndex] = useState(0);
  const handleCollision = useCallback(() => {
    setColorIndex((currentIndex) => (currentIndex + 1) % palette.length);
  }, [palette.length]);
  const { containerRef, logoPointerHandlers, logoRef } = useBouncingAnimation({
    hoverSpeedMultiplier,
    logoWidth,
    onCollision: handleCollision,
    speed,
  });
  const containerClassName = className
    ? `${ROOT_CLASS_NAME} ${className}`
    : ROOT_CLASS_NAME;
  const logoClassName = imageSrc ? IMAGE_LOGO_CLASS_NAME : LOGO_CLASS_NAME;

  return (
    <div ref={containerRef} className={containerClassName} style={style}>
      <div
        ref={logoRef}
        className={logoClassName}
        style={{
          '--bouncing-dvd-animation-color': palette[colorIndex % palette.length],
          '--bouncing-dvd-animation-logo-width': `${logoWidth}px`,
        } as CSSProperties}
        aria-label={imageSrc ? imageAlt : `${label} screensaver logo`}
        {...logoPointerHandlers}
      >
        {imageSrc ? (
          <img
            className={IMAGE_CLASS_NAME}
            src={imageSrc}
            alt={imageAlt}
          />
        ) : (
          <DefaultDVDLogo />
        )}
      </div>
    </div>
  );
}
