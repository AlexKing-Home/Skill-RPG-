import { useState } from "react";
import { startCityLocationArt } from "../data/startCityLocationArt.js";
import "../styles/location-scenes.css";

const cityObjects = [
  {
    id: "city-gate",
    name: "Городские ворота",
    x: 50,
    y: 9.7,
    action: "Осмотреть",
    description: "Главные ворота ведут из Стартового города к дорогам первого этажа.",
  },
  {
    id: "city-forge",
    name: "Кузница",
    x: 19.4,
    y: 23.1,
    action: "Говорить с кузнецом",
    description: "Из кузницы доносится звон металла. За наковальней работает городской кузнец.",
  },
  {
    id: "city-inn",
    name: "Таверна",
    x: 83,
    y: 22.8,
    action: "Говорить с трактирщиком",
    description: "В таверне собираются путники. За стойкой работает трактирщик.",
  },
  {
    id: "city-notice-board",
    name: "Доска объявлений",
    x: 18,
    y: 42.8,
    action: "Прочитать",
    description: "На доске закреплены объявления жителей и первые доступные поручения.",
  },
  {
    id: "city-fountain",
    name: "Городской фонтан",
    x: 50.3,
    y: 55.2,
    action: "Осмотреть",
    description: "Фонтан стоит в центре площади и служит главным ориентиром Стартового города.",
  },
  {
    id: "city-market",
    name: "Торговая лавка",
    x: 83,
    y: 42.8,
    action: "Осмотреть",
    description: "На прилавке разложены припасы. Здесь позже появится покупка и продажа предметов.",
  },
  {
    id: "city-west-alley",
    name: "Западный переулок",
    x: 19.7,
    y: 64.4,
    action: "Осмотреть",
    description: "Узкий переулок уходит между домами к западной части города.",
  },
  {
    id: "city-shrine",
    name: "Святилище",
    x: 82.5,
    y: 64.8,
    action: "Говорить со священником",
    description:
      "Небольшое городское святилище освещено свечами и фонарями. Здесь служит городской священник.",
  },
  {
    id: "city-caravan",
    name: "Караванная повозка",
    x: 19.9,
    y: 85.5,
    action: "Осмотреть",
    description: "Повозка с припасами готовится к дороге. Рядом разгружают ящики и бочки.",
  },
  {
    id: "city-training-yard",
    name: "Тренировочный двор",
    x: 75,
    y: 86,
    action: "Тренировка с манекеном",
    description: "Во дворе стоят тренировочные манекены и стойки с оружием.",
  },
];

const FORGE_SERVICES = [
  {
    id: "upgrade",
    label: "Улучшение оружия",
    description: "Кузнец готов улучшить выбранное оружие, если выполнены условия улучшения.",
  },
  {
    id: "repair",
    label: "Ремонт оружия",
    description: "Кузнец готов восстановить прочность выбранного оружия.",
  },
  {
    id: "talk",
    label: "Поговорить",
    description: "Кузнец готов поговорить о ремесле, оружии и делах Стартового города.",
  },
];

const INN_SERVICES = [
  {
    id: "sell",
    label: "Продать",
    description: "Трактирщик готов посмотреть предметы, которые ты хочешь продать.",
  },
  {
    id: "buy",
    label: "Купить",
    description: "Трактирщик показывает товары, доступные для покупки.",
  },
  {
    id: "talk",
    label: "Поговорить",
    description: "Трактирщик готов поделиться слухами и новостями Стартового города.",
  },
];

const SHRINE_SERVICES = [
  {
    id: "bless-weapon",
    label: "Благословить оружие",
    description: "Священник готов благословить выбранное оружие.",
  },
  {
    id: "buy-healing-potion",
    label: "Купить лечебное зелье",
    description: "Священник предлагает приобрести лечебное зелье.",
  },
  {
    id: "talk",
    label: "Поговорить",
    description: "Священник готов поговорить о святилище, городе и местных событиях.",
  },
];

const CITY_ASPECT_RATIO = 1448 / 1086;
const MAP_TAP_RADIUS = 13.5;

export default function StartCityLocationView({ onStartTraining }) {
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");
  const [forgeMenuOpen, setForgeMenuOpen] = useState(false);
  const [selectedForgeService, setSelectedForgeService] = useState(null);
  const [innMenuOpen, setInnMenuOpen] = useState(false);
  const [selectedInnService, setSelectedInnService] = useState(null);
  const [shrineMenuOpen, setShrineMenuOpen] = useState(false);
  const [selectedShrineService, setSelectedShrineService] = useState(null);
  const selectedObject = cityObjects.find((object) => object.id === selectedId) ?? null;

  function selectObject(objectId) {
    setSelectedId(objectId);
    setMessage("");
    setForgeMenuOpen(false);
    setSelectedForgeService(null);
    setInnMenuOpen(false);
    setSelectedInnService(null);
    setShrineMenuOpen(false);
    setSelectedShrineService(null);
  }

  function handleMapTap(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;

    let nearest = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const object of cityObjects) {
      const dx = x - object.x;
      const dy = (y - object.y) * CITY_ASPECT_RATIO;
      const distance = Math.hypot(dx, dy);

      if (distance < nearestDistance) {
        nearest = object;
        nearestDistance = distance;
      }
    }

    if (nearest && nearestDistance <= MAP_TAP_RADIUS) selectObject(nearest.id);
  }

  function interact() {
    if (!selectedObject) return;

    if (selectedObject.id === "city-forge") {
      setForgeMenuOpen(true);
      setSelectedForgeService(null);
      setMessage(
        "Кузнец: Нужна помощь с оружием? Могу улучшить его, привести в порядок или просто поговорить.",
      );
      return;
    }

    if (selectedObject.id === "city-inn") {
      setInnMenuOpen(true);
      setSelectedInnService(null);
      setMessage(
        "Трактирщик: Добро пожаловать. Хочешь что-нибудь купить, продать или просто поговорить?",
      );
      return;
    }

    if (selectedObject.id === "city-shrine") {
      setShrineMenuOpen(true);
      setSelectedShrineService(null);
      setMessage(
        "Священник: Добро пожаловать. Я могу благословить твоё оружие, предложить лечебное зелье или просто поговорить.",
      );
      return;
    }

    if (selectedObject.id === "city-training-yard") {
      onStartTraining?.();
      return;
    }

    setMessage(selectedObject.description);
  }

  function selectForgeService(service) {
    setSelectedForgeService(service.id);
    setMessage(service.description);
  }

  function selectInnService(service) {
    setSelectedInnService(service.id);
    setMessage(service.description);
  }

  function selectShrineService(service) {
    setSelectedShrineService(service.id);
    setMessage(service.description);
  }

  return (
    <section className="game-view" aria-labelledby="start-city-location-title">
      <div className="game-view__heading">
        <div>
          <span className="game-view__eyebrow">Текущая локация</span>
          <h1 id="start-city-location-title">Стартовый город</h1>
        </div>
        <span className="location-badge">
          <span aria-hidden="true">⌖</span>
          Текущая локация
        </span>
      </div>

      <div className="map-frame map-frame--reference">
        <div
          className="location-map location-map--interactive location-map--start-city"
          aria-label="Стартовый город. Все золотые точки доступны для взаимодействия."
          onClick={handleMapTap}
        >
          <img
            className="map-art-image start-city-location__image"
            src={startCityLocationArt}
            alt="Стартовый город"
            loading="eager"
            decoding="async"
            draggable="false"
          />

          {cityObjects.map((object) => (
            <button
              key={object.id}
              type="button"
              className={`city-hotspot ${selectedId === object.id ? "is-selected" : ""}`}
              style={{ left: `${object.x}%`, top: `${object.y}%` }}
              onClick={(event) => {
                event.stopPropagation();
                selectObject(object.id);
              }}
              aria-label={object.name}
              aria-pressed={selectedId === object.id}
            />
          ))}
        </div>
      </div>

      <div className="interaction-panel" aria-live="polite">
        {selectedObject ? (
          <>
            <div className="interaction-panel__info">
              <span className="interaction-panel__type">Точка интереса</span>
              <strong>{selectedObject.name}</strong>
            </div>
            <button type="button" className="interaction-panel__button" onClick={interact}>
              {selectedObject.action}
            </button>
          </>
        ) : (
          <p className="interaction-panel__hint">
            Нажмите на любую золотую точку города, чтобы выбрать взаимодействие.
          </p>
        )}

        {forgeMenuOpen && selectedObject?.id === "city-forge" && (
          <div className="interaction-panel__actions" aria-label="Услуги кузнеца">
            {FORGE_SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className={`interaction-panel__button ${
                  selectedForgeService === service.id ? "is-selected" : ""
                }`}
                onClick={() => selectForgeService(service)}
                aria-pressed={selectedForgeService === service.id}
              >
                {service.label}
              </button>
            ))}
          </div>
        )}

        {innMenuOpen && selectedObject?.id === "city-inn" && (
          <div className="interaction-panel__actions" aria-label="Услуги трактирщика">
            {INN_SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className={`interaction-panel__button ${
                  selectedInnService === service.id ? "is-selected" : ""
                }`}
                onClick={() => selectInnService(service)}
                aria-pressed={selectedInnService === service.id}
              >
                {service.label}
              </button>
            ))}
          </div>
        )}

        {shrineMenuOpen && selectedObject?.id === "city-shrine" && (
          <div className="interaction-panel__actions" aria-label="Услуги священника">
            {SHRINE_SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className={`interaction-panel__button ${
                  selectedShrineService === service.id ? "is-selected" : ""
                }`}
                onClick={() => selectShrineService(service)}
                aria-pressed={selectedShrineService === service.id}
              >
                {service.label}
              </button>
            ))}
          </div>
        )}

        {message && <p className="interaction-panel__dialogue">{message}</p>}
      </div>
    </section>
  );
}
