# Bouncing DVD Animation

Переиспользуемая React + TypeScript библиотека для плавной анимации в стиле DVD screensaver.

English documentation: [README.md](../../README.md)

Компонент отображает логотип, который постоянно движется внутри родительского контейнера, отскакивает от границ, меняет цвет при столкновениях и может плавно ускоряться при наведении курсора. Анимация реализована через `requestAnimationFrame`, без дополнительной библиотеки для анимаций.

## Возможности

- Плавное движение в стиле DVD screensaver.
- Расчёт столкновений с границами контейнера.
- Отражение скорости при ударе о край.
- Смена цвета дефолтного DVD-логотипа после каждого столкновения.
- Возможность передать свою картинку вместо дефолтного логотипа.
- Плавное ускорение при наведении: логотип не дёргается, а быстро ускользает от курсора.
- Настраиваемые скорость, множитель ускорения, ширина логотипа, палитра цветов и стили контейнера.
- Встроенные TypeScript-типы.
- Сборка в ESM и CommonJS.
- Отдельный CSS-экспорт через `style.css`.

## Установка

```bash
npm install @alexsandrrh/bouncing-dvd-animation
```

Peer dependencies:

```bash
npm install react react-dom
```

Пакет поддерживает React 18 и React 19.

## Базовое Использование

```tsx
import {
  BouncingDVDAnimation,
} from '@alexsandrrh/bouncing-dvd-animation';
import '@alexsandrrh/bouncing-dvd-animation/style.css';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <BouncingDVDAnimation />
    </div>
  );
}
```

Компонент занимает весь размер родительского контейнера. Если у родителя не задана высота, область анимации может схлопнуться или оказаться меньше ожидаемой.

## Своя Картинка

```tsx
import {
  BouncingDVDAnimation,
} from '@alexsandrrh/bouncing-dvd-animation';
import '@alexsandrrh/bouncing-dvd-animation/style.css';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <BouncingDVDAnimation
        imageSrc="/logo.png"
        imageAlt="Company logo"
        logoWidth={180}
      />
    </div>
  );
}
```

Если передан `imageSrc`, компонент отрисует вашу картинку. Если `imageSrc` не передан, используется дефолтный DVD-логотип из Wikimedia:

```text
https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/DVD_logo.svg/1280px-DVD_logo.svg.png
```

Дефолтный логотип отрисовывается через CSS mask, поэтому он сохраняет возможность менять цвет при отскоках.

## Скорость И Ускорение При Наведении

```tsx
<BouncingDVDAnimation
  speed={260}
  hoverSpeedMultiplier={2.2}
/>
```

- `speed` задаёт базовую скорость движения в пикселях в секунду.
- `hoverSpeedMultiplier` умножает базовую скорость, пока курсор находится над логотипом.
- `hoverSpeedMultiplier={1}` отключает ускорение при наведении.

Ускорение при наведении сглажено. Логотип не прыгает при входе и выходе курсора, а плавно стремится к новой скорости и некоторое время сохраняет импульс, ускользая от курсора.

## Свои Цвета

```tsx
<BouncingDVDAnimation
  colors={['#22d3ee', '#f97316', '#a3e635', '#f472b6']}
/>
```

`colors` применяется к дефолтному DVD-логотипу. Если используется своя картинка через `imageSrc`, она отображается как есть и не перекрашивается.

## Props

| Prop | Тип | Значение по умолчанию | Описание |
| --- | --- | --- | --- |
| `className` | `string` | - | Дополнительный CSS-класс для корневого контейнера. |
| `colors` | `readonly string[]` | Встроенная палитра | Цвета дефолтного DVD-логотипа после столкновений с границами. |
| `hoverSpeedMultiplier` | `number` | `1.8` | Множитель базовой скорости при наведении. `1` отключает ускорение. |
| `imageAlt` | `string` | `Custom screensaver image` | Alt-текст для пользовательской картинки. |
| `imageSrc` | `string` | - | URL пользовательской картинки. Если не передан, используется дефолтный DVD-логотип из Wikimedia. |
| `label` | `string` | `DVD` | Доступное имя для дефолтного DVD-логотипа. |
| `logoWidth` | `number` | `176` | Ширина логотипа в пикселях. |
| `speed` | `number` | `220` | Базовая скорость движения в пикселях в секунду. |
| `style` | `CSSProperties` | - | Inline-стили для корневого контейнера. |

## Экспорты

```tsx
import {
  BouncingDVDAnimation,
  DEFAULT_DVD_LOGO_URL,
  DEFAULT_HOVER_SPEED_MULTIPLIER,
  DEFAULT_LABEL,
  DEFAULT_LOGO_COLORS,
  DEFAULT_LOGO_WIDTH,
  DEFAULT_SPEED,
} from '@alexsandrrh/bouncing-dvd-animation';
import type {
  BouncingDVDAnimationProps,
} from '@alexsandrrh/bouncing-dvd-animation';
```

CSS:

```tsx
import '@alexsandrrh/bouncing-dvd-animation/style.css';
```

## Example App

В репозитории есть отдельное demo-приложение в [example](example).

```bash
npm run dev
npm run build:demo
npm run preview
```

## Разработка

```bash
npm install
npm test
npm run build
```

Скрипты:

| Скрипт | Описание |
| --- | --- |
| `npm run dev` | Запускает Vite demo-приложение из `example/`. |
| `npm test` | Запускает unit-тесты Vitest. |
| `npm run build` | Собирает библиотеку в `dist`. |
| `npm run build:demo` | Собирает demo-приложение из `example/` в `dist-demo`. |
| `npm run preview` | Запускает preview собранного demo-приложения. |

## Результат Сборки

После библиотечной сборки создаются файлы:

```text
dist/index.js
dist/index.cjs
dist/index.css
dist/types/index.d.ts
```

`react` и `react-dom` указаны как peer dependencies и не включаются внутрь итогового пакета.
