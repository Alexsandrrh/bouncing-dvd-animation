export const DEFAULT_LOGO_COLORS = [
  '#22d3ee',
  '#a3e635',
  '#f97316',
  '#f472b6',
  '#c084fc',
  '#facc15',
  '#38bdf8',
] as const;

export const DEFAULT_LABEL = 'DVD';
export const DEFAULT_DVD_LOGO_URL =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/DVD_logo.svg/1280px-DVD_logo.svg.png';
export const DEFAULT_LOGO_WIDTH = 176;
export const DEFAULT_SPEED = 220;
export const DEFAULT_HOVER_SPEED_MULTIPLIER = 1.8;

// Защита от больших скачков после фризов вкладки или задержек event loop.
export const MAX_FRAME_DELTA_SECONDS = 0.05;

// Стартуем по диагонали с единичным направлением, чтобы скорость была равна speed.
export const START_DIRECTION = 1 / Math.sqrt(2);

// Коэффициенты ниже подобраны для ощущения "быстро ускользает, но не дёргается".
export const HOVER_ACCELERATION_RATE = 14;
export const HOVER_DECAY_RATE = 2.8;
export const HOVER_STEERING_RATE = 12;
export const SPEED_EASING_RATE = 14;
