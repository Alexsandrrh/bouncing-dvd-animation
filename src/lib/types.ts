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
