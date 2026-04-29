import { type ChangeEvent, useEffect, useState } from "react";
import { BouncingDVDAnimation } from "@/index";

export function App() {
  const [speed, setSpeed] = useState(220);
  const [hoverSpeedMultiplier, setHoverSpeedMultiplier] = useState(1.8);
  const [customImage, setCustomImage] = useState<string | undefined>();

  useEffect(() => {
    return () => {
      if (customImage) {
        URL.revokeObjectURL(customImage);
      }
    };
  }, [customImage]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    setCustomImage(file ? URL.createObjectURL(file) : undefined);
  };

  const handleClearImage = () => {
    setCustomImage(undefined);
  };

  return (
    <main className="app">
      <BouncingDVDAnimation
        hoverSpeedMultiplier={hoverSpeedMultiplier}
        imageAlt="Custom bouncing image"
        imageSrc={customImage}
        logoWidth={customImage ? 150 : 176}
        speed={speed}
      />

      <section className="controls" aria-label="Bouncing logo controls">
        <label className="controls__field">
          <span className="controls__label">Скорость</span>
          <input
            className="controls__range"
            type="range"
            min="50"
            max="1200"
            step="10"
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
          />
          <span className="controls__value">{speed}px/s</span>
        </label>

        <label className="controls__field">
          <span className="controls__label">Наведение</span>
          <input
            className="controls__range"
            type="range"
            min="1"
            max="4"
            step="0.1"
            value={hoverSpeedMultiplier}
            onChange={(event) => setHoverSpeedMultiplier(Number(event.target.value))}
          />
          <span className="controls__value">x{hoverSpeedMultiplier.toFixed(1)}</span>
        </label>

        <label className="controls__upload">
          <input type="file" accept="image/*" onChange={handleImageChange} />
          <span>Картинка</span>
        </label>

        {customImage ? (
          <button
            className="controls__button"
            type="button"
            onClick={handleClearImage}
          >
            Сбросить
          </button>
        ) : null}
      </section>
    </main>
  );
}
