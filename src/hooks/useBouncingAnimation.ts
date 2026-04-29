import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  DEFAULT_HOVER_SPEED_MULTIPLIER,
  DEFAULT_SPEED,
  MAX_FRAME_DELTA_SECONDS,
} from '@lib/constants';
import {
  clampPosition,
  createInitialVelocity,
  getEscapeDirection,
  getNextFrame,
  getNextHoverBoost,
  getSmoothedVelocity,
  getTargetSpeed,
  normalizeHoverSpeedMultiplier,
  normalizeSpeed,
} from '@lib/physics';
import type { Bounds, Point, SpeedConfig } from '@lib/types';

type UseBouncingAnimationOptions = {
  hoverSpeedMultiplier?: number;
  logoWidth: number;
  onCollision?: () => void;
  speed?: number;
};

// На сервере useLayoutEffect шумит предупреждением, поэтому для SSR используем useEffect.
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useBouncingAnimation({
  hoverSpeedMultiplier = DEFAULT_HOVER_SPEED_MULTIPLIER,
  logoWidth,
  onCollision,
  speed = DEFAULT_SPEED,
}: UseBouncingAnimationOptions) {
  const baseSpeed = normalizeSpeed(speed);
  const safeHoverSpeedMultiplier = normalizeHoverSpeedMultiplier(hoverSpeedMultiplier);

  // Всё, что меняется каждый кадр, хранится в ref. Так анимация остаётся плавной:
  // requestAnimationFrame напрямую обновляет transform, не заставляя React ререндерить дерево.
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const boundsRef = useRef<Bounds>({
    containerWidth: 0,
    containerHeight: 0,
    logoWidth,
    logoHeight: logoWidth * 0.54,
  });
  const escapeDirectionRef = useRef<Point | null>(null);
  const hoverBoostRef = useRef(0);
  const isLogoHoveredRef = useRef(false);
  const onCollisionRef = useRef(onCollision);
  const positionRef = useRef<Point>({ x: 24, y: 24 });
  const previousTimeRef = useRef<number | null>(null);
  const speedConfigRef = useRef<SpeedConfig>({
    baseSpeed,
    hoverSpeedMultiplier: safeHoverSpeedMultiplier,
  });
  const velocityRef = useRef<Point>(createInitialVelocity(baseSpeed));

  useEffect(() => {
    // Props могут меняться из React, а RAF-цикл должен читать свежие значения
    // без пересоздания анимационного эффекта.
    speedConfigRef.current = {
      baseSpeed,
      hoverSpeedMultiplier: safeHoverSpeedMultiplier,
    };
  }, [baseSpeed, safeHoverSpeedMultiplier]);

  useEffect(() => {
    onCollisionRef.current = onCollision;
  }, [onCollision]);

  useIsomorphicLayoutEffect(() => {
    const containerElement = containerRef.current;
    const logoElement = logoRef.current;

    if (!containerElement || !logoElement) {
      return undefined;
    }

    const applyTransform = () => {
      const { x, y } = positionRef.current;
      logoElement.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const measure = () => {
      const containerRect = containerElement.getBoundingClientRect();
      const logoRect = logoElement.getBoundingClientRect();

      boundsRef.current = {
        containerWidth: containerRect.width,
        containerHeight: containerRect.height,
        logoWidth: logoRect.width,
        logoHeight: logoRect.height,
      };

      positionRef.current = clampPosition(positionRef.current, boundsRef.current);
      applyTransform();
    };

    measure();

    // Размеры читаем только при изменениях контейнера/логотипа, а не в каждом кадре.
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(containerElement);
      resizeObserver.observe(logoElement);

      return () => {
        resizeObserver.disconnect();
      };
    }

    window.addEventListener('resize', measure);

    return () => {
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const logoElement = logoRef.current;

    if (!logoElement || typeof requestAnimationFrame === 'undefined') {
      return undefined;
    }

    const step = (time: number) => {
      const previousTime = previousTimeRef.current ?? time;
      // Ограничиваем delta после скрытой вкладки или подвисания, чтобы логотип
      // не "телепортировался" через весь контейнер за один кадр.
      const deltaSeconds = Math.min(
        (time - previousTime) / 1000,
        MAX_FRAME_DELTA_SECONDS,
      );

      previousTimeRef.current = time;

      // Hover не переключает скорость резко. Сначала считаем плавный boost,
      // потом на его основе подводим текущую скорость к целевой.
      const hoverBoost = getNextHoverBoost(
        hoverBoostRef.current,
        isLogoHoveredRef.current,
        deltaSeconds,
      );
      const { baseSpeed: currentBaseSpeed, hoverSpeedMultiplier: currentHoverSpeedMultiplier } =
        speedConfigRef.current;
      const targetSpeed = getTargetSpeed(
        currentBaseSpeed,
        currentHoverSpeedMultiplier,
        hoverBoost,
      );

      hoverBoostRef.current = hoverBoost;
      velocityRef.current = getSmoothedVelocity(
        velocityRef.current,
        targetSpeed,
        hoverBoost,
        escapeDirectionRef.current,
        deltaSeconds,
      );

      // После сглаживания скорости применяем физику столкновений с контейнером.
      const { didCollide, nextPosition, nextVelocity } = getNextFrame(
        positionRef.current,
        velocityRef.current,
        boundsRef.current,
        deltaSeconds,
      );

      positionRef.current = nextPosition;
      velocityRef.current = nextVelocity;
      logoElement.style.transform = `translate3d(${nextPosition.x}px, ${nextPosition.y}px, 0)`;

      if (didCollide) {
        onCollisionRef.current?.();
      }

      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      previousTimeRef.current = null;
    };
  }, []);

  const updatePointerEscapeDirection = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const containerElement = containerRef.current;

      if (!containerElement) {
        return;
      }

      const pointerPosition = getPointerPosition(event, containerElement);

      // Направление "побега" пересчитывается из текущего положения курсора.
      // После pointerleave оно ещё используется во время затухания hoverBoost.
      escapeDirectionRef.current = getEscapeDirection(
        positionRef.current,
        velocityRef.current,
        boundsRef.current,
        pointerPosition,
      );
    },
    [],
  );

  const handleLogoPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      isLogoHoveredRef.current = true;
      updatePointerEscapeDirection(event);
    },
    [updatePointerEscapeDirection],
  );

  const handleLogoPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      isLogoHoveredRef.current = true;
      updatePointerEscapeDirection(event);
    },
    [updatePointerEscapeDirection],
  );

  const handleLogoPointerLeave = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      isLogoHoveredRef.current = false;
      updatePointerEscapeDirection(event);
    },
    [updatePointerEscapeDirection],
  );

  return {
    containerRef,
    logoRef,
    logoPointerHandlers: {
      onPointerEnter: handleLogoPointerEnter,
      onPointerLeave: handleLogoPointerLeave,
      onPointerMove: handleLogoPointerMove,
    },
  };
}

function getPointerPosition(
  event: ReactPointerEvent<HTMLDivElement>,
  containerElement: HTMLDivElement,
): Point {
  const containerRect = containerElement.getBoundingClientRect();

  return {
    x: event.clientX - containerRect.left,
    y: event.clientY - containerRect.top,
  };
}
