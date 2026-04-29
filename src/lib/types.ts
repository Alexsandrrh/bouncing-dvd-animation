import type { CSSProperties } from 'react';

export type Point = {
  x: number;
  y: number;
};

export type Bounds = {
  containerWidth: number;
  containerHeight: number;
  logoWidth: number;
  logoHeight: number;
};

export type BouncingFrame = {
  didCollide: boolean;
  nextPosition: Point;
  nextVelocity: Point;
};

export type SpeedConfig = {
  baseSpeed: number;
  hoverSpeedMultiplier: number;
};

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
