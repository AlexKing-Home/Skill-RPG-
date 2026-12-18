import { useEffect, useRef, useState } from "react";
import { locationMapArt } from "../data/assets.js";
import { swampLocationArt } from "../data/swampLocationArt.js";
import { swampDeepPathArt, swampRootsBurrowArt } from "../data/swampSubLocations.js";

const fieldObjects = [
  {
    id: "field-npc-wanderer",
    type: "npc",
    name: "Странник",
    x: 34,
    y: 43,
    action: "Поговорить",
  },
  {
    id: "field-chest-01",
    type: "chest",
    name: "Старинный сундук",
    x: 72,
    y: 64,
    action: "Открыть",
  },
];

const SWAMP_TAP_RADIUS = 8;

const swampPoints = [
  {
    id: "swamp-arch",
    type: "inspect",
    name: "Затопленная арка",
    action: "Осмотреть",
    x: 21,
    y: 17.6,
    text: "Старая каменная арка почти ушла под воду. На камнях заметны стёртые символы.",
  },
  {
    id: "swamp-deep-path",
    type: "move",
    name: "Тропа в глубь болота",
    action: "Перейти",
    x: 20.5,
    y: 76,
    targetScene: "deep-path",
    text: "Топкая тропа уходит дальше в густой туман. Путь обнаружен.",
  },
  {
    id: "swamp-tree",
    type: "inspect",
    name: "Искажённое дерево",
    action: "Осмотреть",
    x: 55,
    y: 14,
    text: "Из полого ствола сочится слабое зелёное свечение.",
  },
  {
    id: "swamp-pool",
    type: "inspect",
    name: "Ядовитая заводь",
    action: "Осмотреть",
    x: 22,
    y: 60,
    text: "Вода здесь пузырится и светится изнутри. Прикасаться к ней опасно.",
  },
  {
    id: "swamp-cave",
    type: "move",
    name: "Нора среди корней",
    action: "Перейти",
    x: 84,
    y: 19,
    targetScene: "roots-burrow",
    text: "Между корнями виднеется узкий тёмный проход. Путь обнаружен.",
  },
  {
    id: "swamp-statue",
    type: "inspect",
    name: "Затонувшая статуя",
    action: "Осмотреть",
    x: 51,
    y: 34,
    text: "Каменное лицо выступает из воды. Кто-то оставил здесь древний идол.",
  },
  {
    id: "swamp-remains",
    type: "inspect",
    name: "Останки путника",
    action: "Осмотреть",
    x: 82,
    y: 41,
    text: "Кости лежат прямо в воде. Рядом могут остаться полезные вещи.",
  },
  {
    id: "swamp-roots",
    type: "inspect",
    name: "Корни у топи",
    action: "Осмотреть",
    x: 80,
    y: 76,
    text: "Корни образуют естественное укрытие. Внутри что-то блеснуло.",
  },
  {
    id: "swamp-bridge",
    type: "move",
    name: "Гнилой мост",
    action: "Перейти",
    x: 52.5,
    y: 51,
    text: "Старый настил ещё держится и ведёт к другой части болота. Путь обнаружен.",
  },
  {
    id: "swamp-camp",
    type: "inspect",
    name: "Покинутый лагерь",
    action: "Осмотреть",
    x: 18,
    y: 41,
    text: "У погасшего костра остались следы старой стоянки.",
  },
];

const inspect = (id, name, x, y, text) => ({
  id,
  name,
  x,
  y,
  text,
  type: "inspect",
  action: "Осмотреть",
});
const deepPoints = [
  inspect("deep-cave", "Каменный проход", 20, 17, "Под сводом арки исчезает тонкая тропа."),
  inspect("deep-runes", "Рунические камни", 72, 18, "Камни светятся над заболоченной землёй."),
  inspect("deep-camp", "Старая стоянка", 18, 43, "Костёр давно погас."),
  inspect("deep-roots", "Переплетённые корни", 84, 45, "Корни старого дерева уходят под воду."),
  inspect(
    "deep-bridge",
    "Деревянный настил",
    51,
    50,
    "По мосткам можно разглядеть дальнюю часть топи.",
  ),
  inspect("deep-arch", "Заросшая арка", 20, 73, "Камни покрыты влажным мхом."),
  inspect(
    "deep-chest",
    "Старинный сундук",
    81,
    80,
    "Сундук едва заметен среди травы; здесь доступен только осмотр.",
  ),
];
const rootsPoints = [
  inspect(
    "roots-tools",
    "Заброшенная мастерская",
    17,
    20,
    "Между корнями остались старые инструменты.",
  ),
  inspect("roots-amber", "Янтарное свечение", 51, 26, "В полости виднеется тёплый свет."),
  inspect("roots-passage", "Тёмный лаз", 85, 22, "Из лаза доносится прохладный воздух."),
  inspect("roots-camp", "Укрытие", 19, 46, "Костёр освещает свод из корней."),
  inspect("roots-bones", "Кости", 86, 47, "Останки лежат среди переплетённых корней."),
  inspect("roots-pool", "Подземный водоём", 50, 57, "Тихая вода отражает свет."),
  inspect("roots-tunnel", "Нижний ход", 19, 78, "Тёмный тоннель теряется под корнями."),
  inspect(
    "roots-chest",
    "Старинный сундук",
    80,
    80,
    "Сундук укрыт корнями; здесь доступен только осмотр.",
  ),
];

const swampScenes = {
  swamp: {
    title: "Болото",
    art: swampLocationArt,
    points: swampPoints,
    aspect: "4 / 5",
  },
  "deep-path": {
    title: "Тропа в глубь болота",
    art: swampDeepPathArt,
    points: deepPoints,
    aspect: "1199 / 1312",
  },
  "roots-burrow": {
    title: "Нора среди корней",
    art: swampRootsBurrowArt,
    points: rootsPoints,
    aspect: "1199 / 1312",
  },
};

function swampPointStyle(point) {
  return {
    left: `${point.x}%`,
    top: `${point.y}%`,
  };
}

export default function LocationMapView({ location, worldState = {}, onOpenChest }) {
  const [selectedId, setSelectedId] = useState(null);
  const [dialogue, setDialogue] = useState("");
  const [swampArtStatus, setSwampArtStatus] = useState("loading");
  const [swampSceneId, setSwampSceneId] = useState("swamp");
  const swampPointerStart = useRef(null);

  const isField = ["field", "meadows"].includes(location.nodeId);
  const isSwamp = location.nodeId === "swamp";
  const isBaseSwamp = isSwamp && swampSceneId === "swamp";
  const swampScene = swampScenes[swampSceneId] ?? swampScenes.swamp;
  const openedChests = worldState.openedChests ?? [];
  const sceneObjects = isSwamp ? swampScene.points : isField ? fieldObjects : [];
  const selectedObject = sceneObjects.find((object) => object.id === selectedId) ?? null;

  useEffect(() => {
    setSelectedId(null);
    setDialogue("");
    setSwampSceneId("swamp");
    setSwampArtStatus("loading");
    swampPointerStart.current = null;
  }, [location.nodeId]);

  useEffect(() => {
    if (!isSwamp) return;
    setSelectedId(null);
    setDialogue("");
    setSwampArtStatus("loading");
    swampPointerStart.current = null;
  }, [isSwamp, swampSceneId]);

  function handleObjectTap(objectId) {
    setSelectedId(objectId);
    setDialogue("");
  }

  function handleSwampPointerDown(event) {
    if (!isSwamp || swampArtStatus !== "ready") return;

    swampPointerStart.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    };
  }

  function handleSwampPointerUp(event) {
    if (!isSwamp || swampArtStatus !== "ready") return;

    const start = swampPointerStart.current;
    swampPointerStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;

    const movement = Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY);
    if (movement > 18) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const sourceX = ((event.clientX - rect.left) / rect.width) * 100;
    const sourceY = ((event.clientY - rect.top) / rect.height) * 100;

    let nearestPoint = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const point of swampScene.points) {
      const distance = Math.hypot(
        sourceX - point.x,
        ((sourceY - point.y) * rect.height) / rect.width,
      );
      if (distance < nearestDistance) {
        nearestPoint = point;
        nearestDistance = distance;
      }
    }

    if (nearestPoint && nearestDistance <= SWAMP_TAP_RADIUS) {
      handleObjectTap(nearestPoint.id);
    }
  }

  function handleSwampPointerCancel() {
    swampPointerStart.current = null;
  }

  function handleInteract() {
    if (!selectedObject) return;

    if (isSwamp) {
      if (selectedObject.type === "move" && selectedObject.targetScene) {
        setSwampArtStatus("loading");
        setSwampSceneId(selectedObject.targetScene);
        return;
      }

      setDialogue(selectedObject.text);
      return;
    }

    if (selectedObject.type === "npc") {
      setDialogue(
        "Странник: За лугами начинается дорога к лесу. Если пойдёшь дальше, держись ближе к тропе.",
      );
      return;
    }

    if (selectedObject.type === "chest") {
      const isOpened = openedChests.includes(selectedObject.id);
      if (!isOpened) onOpenChest?.(selectedObject.id);
      setDialogue(isOpened ? "Сундук уже открыт." : "Вы открыли старинный сундук.");
    }
  }

  function returnToSwamp() {
    setSwampArtStatus("loading");
    setSwampSceneId("swamp");
  }

  function getObjectType(object) {
    if (object.type === "npc") return "NPC";
    if (object.type === "chest") return "Объект";
    if (object.type === "move") return "Переход";
    return "Точка интереса";
  }

  const title = isSwamp ? swampScene.title : location.areaName;

  return (
    <section className="game-view" aria-labelledby="location-map-title">
      <div className="game-view__heading">
        <div>
          <span className="game-view__eyebrow">
            {isSwamp ? "Местоположение героя" : "Текущая локация"}
          </span>
          <h1 id="location-map-title">{title}</h1>
        </div>
        <span className="location-badge">
          <span aria-hidden="true">⌖</span>
          Текущая локация
        </span>
      </div>

      <div className="map-frame map-frame--reference">
        <div
          className={`location-map location-map--reference map-art-shell ${
            isField ? "location-map--interactive" : ""
          } ${isSwamp ? "location-map--swamp" : ""}`}
          aria-label={
            isSwamp
              ? `${swampScene.title}. ${
                  isBaseSwamp
                    ? "Нажмите на светящуюся точку для взаимодействия."
                    : "Подлокация болота."
                }`
              : isField
                ? "Луга. На локации есть NPC и сундук, доступные для взаимодействия."
                : "Карта текущей локации."
          }
          style={isSwamp ? { "--swamp-aspect": swampScene.aspect } : undefined}
          onPointerDown={isSwamp ? handleSwampPointerDown : undefined}
          onPointerUp={isSwamp ? handleSwampPointerUp : undefined}
          onPointerCancel={isSwamp ? handleSwampPointerCancel : undefined}
        >
          {!isSwamp && (
            <div className="map-fallback" aria-hidden="true">
              <span className="location-fallback__road location-fallback__road--h" />
              <span className="location-fallback__road location-fallback__road--v" />
              <span className="location-fallback__zone location-fallback__zone--one">
                Лесная чаща
              </span>
              <span className="location-fallback__zone location-fallback__zone--two">
                Заброшенные руины
              </span>
              <span className="location-fallback__zone location-fallback__zone--three">
                Каменные холмы
              </span>
              <span className="location-fallback__zone location-fallback__zone--four">
                Туманные топи
              </span>
            </div>
          )}

          {isSwamp ? (
            <>
              <img
                key={swampSceneId}
                className="map-art-image"
                src={swampScene.art}
                alt={swampScene.title}
                loading="eager"
                decoding="async"
                onLoad={() => setSwampArtStatus("ready")}
                onError={() => setSwampArtStatus("error")}
              />
              {swampArtStatus !== "ready" && (
                <div className="embedded-art-status" aria-live="polite">
                  {swampArtStatus === "error"
                    ? "Не удалось загрузить локацию"
                    : "Загрузка локации…"}
                </div>
              )}
            </>
          ) : (
            <img
              className="map-art-image"
              src={locationMapArt}
              alt=""
              aria-hidden="true"
              onError={(event) => {
                event.currentTarget.hidden = true;
                event.currentTarget.style.display = "none";
              }}
            />
          )}

          {isField &&
            fieldObjects.map((object) => {
              const opened = object.type === "chest" && openedChests.includes(object.id);
              return (
                <button
                  key={object.id}
                  type="button"
                  className={`field-object field-object--${object.type} ${
                    selectedId === object.id ? "is-selected" : ""
                  } ${opened ? "is-opened" : ""}`}
                  style={{ left: `${object.x}%`, top: `${object.y}%` }}
                  onClick={() => handleObjectTap(object.id)}
                  aria-pressed={selectedId === object.id}
                >
                  <span className="field-object__icon" aria-hidden="true">
                    {object.type === "npc" ? "!" : opened ? "□" : "▣"}
                  </span>
                  <span className="field-object__label">{object.name}</span>
                </button>
              );
            })}

          {isSwamp &&
            swampArtStatus === "ready" &&
            swampScene.points.map((point) => (
              <button
                key={point.id}
                type="button"
                className={`swamp-point ${selectedId === point.id ? "is-selected" : ""}`}
                style={swampPointStyle(point)}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => handleObjectTap(point.id)}
                aria-label={`${point.name}. ${point.action}`}
                aria-pressed={selectedId === point.id}
              >
                <span className="swamp-point__pulse" aria-hidden="true" />
                <span className="swamp-point__sr-label">{point.name}</span>
              </button>
            ))}
        </div>
      </div>

      {(isField || isSwamp) && (
        <div className="interaction-panel" aria-live="polite">
          {selectedObject ? (
            <>
              <div className="interaction-panel__info">
                <span className="interaction-panel__type">{getObjectType(selectedObject)}</span>
                <strong>{selectedObject.name}</strong>
              </div>
              <button
                type="button"
                className="interaction-panel__button"
                onClick={handleInteract}
                disabled={
                  selectedObject.type === "chest" && openedChests.includes(selectedObject.id)
                }
              >
                {selectedObject.type === "chest" && openedChests.includes(selectedObject.id)
                  ? "Открыт"
                  : selectedObject.action}
              </button>
            </>
          ) : (
            <p className="interaction-panel__hint">
              {isSwamp
                ? swampArtStatus === "ready"
                  ? "Нажмите на светящуюся точку на болоте, чтобы выбрать действие."
                  : "Дождитесь загрузки изображения болота."
                : "Нажмите на Странника или сундук на локации, чтобы выбрать взаимодействие."}
            </p>
          )}

          {isSwamp && !isBaseSwamp && (
            <button type="button" className="interaction-panel__button" onClick={returnToSwamp}>
              Вернуться на Болото
            </button>
          )}
          {dialogue && <p className="interaction-panel__dialogue">{dialogue}</p>}
        </div>
      )}
    </section>
  );
}
