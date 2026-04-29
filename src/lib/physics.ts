import {
  DEFAULT_HOVER_SPEED_MULTIPLIER,
  DEFAULT_SPEED,
  HOVER_ACCELERATION_RATE,
  HOVER_DECAY_RATE,
  HOVER_STEERING_RATE,
  SPEED_EASING_RATE,
  START_DIRECTION,
} from './constants';
import type { Bounds, BouncingFrame, Point } from './types';

type AxisFrame = {
  didCollide: boolean;
  nextPosition: number;
  nextVelocity: number;
};

const DEFAULT_DIRECTION: Point = {
  x: START_DIRECTION,
  y: START_DIRECTION,
};

export function normalizeSpeed(speed: number): number {
  return Number.isFinite(speed) ? Math.max(speed, 0) : DEFAULT_SPEED;
}

export function normalizeHoverSpeedMultiplier(hoverSpeedMultiplier: number): number {
  return Number.isFinite(hoverSpeedMultiplier)
    ? Math.max(hoverSpeedMultiplier, 1)
    : DEFAULT_HOVER_SPEED_MULTIPLIER;
}

export function createInitialVelocity(speed: number): Point {
  return {
    x: normalizeSpeed(speed) * START_DIRECTION,
    y: normalizeSpeed(speed) * START_DIRECTION,
  };
}

export function clampPosition(position: Point, bounds: Bounds): Point {
  return {
    x: Math.min(Math.max(position.x, 0), Math.max(bounds.containerWidth - bounds.logoWidth, 0)),
    y: Math.min(Math.max(position.y, 0), Math.max(bounds.containerHeight - bounds.logoHeight, 0)),
  };
}

// Один шаг физики: двигаем логотип и отражаем скорость, если достигнут край.
export function getNextFrame(
  position: Point,
  velocity: Point,
  bounds: Bounds,
  deltaSeconds: number,
): BouncingFrame {
  const maxX = Math.max(bounds.containerWidth - bounds.logoWidth, 0);
  const maxY = Math.max(bounds.containerHeight - bounds.logoHeight, 0);
  const xFrame = getNextAxisFrame(position.x, velocity.x, maxX, deltaSeconds);
  const yFrame = getNextAxisFrame(position.y, velocity.y, maxY, deltaSeconds);

  return {
    didCollide: xFrame.didCollide || yFrame.didCollide,
    nextPosition: {
      x: xFrame.nextPosition,
      y: yFrame.nextPosition,
    },
    nextVelocity: {
      x: xFrame.nextVelocity,
      y: yFrame.nextVelocity,
    },
  };
}

// Вектор от курсора к центру логотипа. Если курсор ровно в центре,
// используем текущее направление движения как стабильный fallback.
export function getEscapeDirection(
  position: Point,
  velocity: Point,
  bounds: Bounds,
  pointerPosition: Point,
): Point {
  const logoCenter = {
    x: position.x + bounds.logoWidth / 2,
    y: position.y + bounds.logoHeight / 2,
  };

  return normalizeDirection(
    {
      x: logoCenter.x - pointerPosition.x,
      y: logoCenter.y - pointerPosition.y,
    },
    normalizeDirection(velocity, DEFAULT_DIRECTION),
  );
}

// Итоговая скорость между baseSpeed и baseSpeed * hoverSpeedMultiplier.
export function getTargetSpeed(
  baseSpeed: number,
  hoverSpeedMultiplier: number,
  hoverBoost: number,
): number {
  return baseSpeed * (1 + (hoverSpeedMultiplier - 1) * hoverBoost);
}

// Плавно наращивает и затухает hover-состояние, чтобы pointerleave не давал рывков.
export function getNextHoverBoost(
  currentBoost: number,
  isLogoHovered: boolean,
  deltaSeconds: number,
): number {
  const targetBoost = isLogoHovered ? 1 : 0;
  const rate = isLogoHovered ? HOVER_ACCELERATION_RATE : HOVER_DECAY_RATE;

  return lerp(currentBoost, targetBoost, getFrameBlend(rate, deltaSeconds));
}

// Сохраняет направление движения, но мягко доворачивает его в сторону от курсора.
export function getSmoothedVelocity(
  velocity: Point,
  targetSpeed: number,
  hoverBoost: number,
  escapeDirection: Point | null,
  deltaSeconds: number,
): Point {
  const currentSpeed = Math.hypot(velocity.x, velocity.y);
  const nextSpeed = lerp(
    currentSpeed,
    targetSpeed,
    getFrameBlend(SPEED_EASING_RATE, deltaSeconds),
  );
  let nextDirection = normalizeDirection(velocity, DEFAULT_DIRECTION);

  if (escapeDirection && hoverBoost > 0.001) {
    nextDirection = normalizeDirection(
      {
        x: lerp(
          nextDirection.x,
          escapeDirection.x,
          getFrameBlend(HOVER_STEERING_RATE * hoverBoost, deltaSeconds),
        ),
        y: lerp(
          nextDirection.y,
          escapeDirection.y,
          getFrameBlend(HOVER_STEERING_RATE * hoverBoost, deltaSeconds),
        ),
      },
      nextDirection,
    );
  }

  return {
    x: nextDirection.x * nextSpeed,
    y: nextDirection.y * nextSpeed,
  };
}

// Frame-rate independent blend: одинаково ощущается на 60Hz и 120Hz.
export function getFrameBlend(rate: number, deltaSeconds: number): number {
  return 1 - Math.exp(-rate * deltaSeconds);
}

export function lerp(start: number, end: number, blend: number): number {
  return start + (end - start) * blend;
}

export function normalizeDirection(vector: Point, fallback: Point): Point {
  const length = Math.hypot(vector.x, vector.y);

  if (length < 0.0001) {
    return fallback;
  }

  return {
    x: vector.x / length,
    y: vector.y / length,
  };
}

function getNextAxisFrame(
  position: number,
  velocity: number,
  maxPosition: number,
  deltaSeconds: number,
): AxisFrame {
  if (maxPosition === 0) {
    return {
      didCollide: false,
      nextPosition: 0,
      nextVelocity: velocity,
    };
  }

  const nextPosition = position + velocity * deltaSeconds;

  if (nextPosition <= 0) {
    return {
      didCollide: true,
      nextPosition: 0,
      nextVelocity: Math.abs(velocity),
    };
  }

  if (nextPosition >= maxPosition) {
    return {
      didCollide: true,
      nextPosition: maxPosition,
      nextVelocity: -Math.abs(velocity),
    };
  }

  return {
    didCollide: false,
    nextPosition,
    nextVelocity: velocity,
  };
}
