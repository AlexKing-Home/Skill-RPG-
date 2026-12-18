import { useMemo, useState } from "react";
import SkinCard from "../components/SkinCard.jsx";
import CreationClassDetails from "../components/CreationClassDetails.jsx";
import { creationCrest, fantasyBackground } from "../data/assets.js";
import { createCharacter, getSkinsByGender } from "../data/skins.js";

const suggestedNames = {
  male: ["Грем", "Реймонд", "Альрик", "Каэль", "Эйдан", "Роэн"],
  female: ["Лира", "Эйра", "Селена", "Ариэль", "Найра", "Мира"],
};

export default function CharacterCreationScreen({ onBack, onCreate }) {
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState("male");
  const [selectedClassId, setSelectedClassId] = useState("swordsman");
  const [error, setError] = useState("");

  const visibleSkins = useMemo(() => getSkinsByGender(gender), [gender]);
  const selectedSkin =
    visibleSkins.find((skin) => skin.classId === selectedClassId) ?? visibleSkins[0];

  function chooseGender(nextGender) {
    setGender(nextGender);
    setError("");
  }

  function chooseRandomName() {
    const names = suggestedNames[gender].filter((name) => name !== nickname);
    setNickname(names[Math.floor(Math.random() * names.length)]);
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    const cleanNickname = nickname.trim();
    if (cleanNickname.length < 2 || cleanNickname.length > 20) {
      setError("Никнейм должен содержать от 2 до 20 символов.");
      return;
    }
    onCreate(createCharacter(cleanNickname, selectedSkin));
  }

  return (
    <main className="screen screen--creation screen--creation-reference">
      <form
        className="creation-reference"
        style={{ "--creation-backdrop": `url("${fantasyBackground}")` }}
        onSubmit={submit}
      >
        <header className="creation-reference__header">
          <button
            className="creation-reference__round-back"
            type="button"
            onClick={onBack}
            aria-label="Назад"
          >
            ←
          </button>
          <img
            className="creation-reference__crest"
            src={creationCrest}
            alt=""
            aria-hidden="true"
          />
          <h1>Создание персонажа</h1>
        </header>

        <div className="creation-reference__controls">
          <div className="creation-reference__control-row">
            <label className="creation-reference__field-label" htmlFor="nickname">
              Никнейм
            </label>
            <input
              id="nickname"
              className="creation-reference__nickname"
              value={nickname}
              onChange={(event) => {
                setNickname(event.target.value);
                setError("");
              }}
              maxLength={20}
              autoComplete="off"
              placeholder="Введите никнейм..."
              aria-invalid={Boolean(error)}
            />
            <button
              className="creation-reference__dice"
              type="button"
              onClick={chooseRandomName}
              aria-label="Случайный никнейм"
              title="Случайный никнейм"
            >
              ⚄
            </button>
          </div>
          <div
            className="creation-reference__control-row creation-reference__gender-row"
            role="group"
            aria-label="Пол"
          >
            <span className="creation-reference__field-label">Пол</span>
            <button
              type="button"
              className={`creation-reference__gender creation-reference__gender--male ${gender === "male" ? "is-active" : ""}`}
              onClick={() => chooseGender("male")}
              aria-pressed={gender === "male"}
            >
              <span aria-hidden="true">♂</span>
              Мужской
            </button>
            <button
              type="button"
              className={`creation-reference__gender creation-reference__gender--female ${gender === "female" ? "is-active" : ""}`}
              onClick={() => chooseGender("female")}
              aria-pressed={gender === "female"}
            >
              <span aria-hidden="true">♀</span>
              Женский
            </button>
          </div>
        </div>

        <section className="creation-reference__classes" aria-labelledby="creation-class-title">
          <h2 id="creation-class-title" className="creation-reference__section-heading">
            <span aria-hidden="true">◆</span> Выберите класс / внешность{" "}
            <span aria-hidden="true">◆</span>
          </h2>
          <div className="creation-reference__class-layout">
            <div className="creation-reference__cards" role="group" aria-label="Классы персонажа">
              {visibleSkins.map((skin) => (
                <SkinCard
                  key={skin.id}
                  skin={skin}
                  selected={selectedSkin.id === skin.id}
                  onSelect={() => {
                    setSelectedClassId(skin.classId);
                    setError("");
                  }}
                />
              ))}
            </div>
            <CreationClassDetails skin={selectedSkin} />
          </div>
        </section>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="creation-reference__actions">
          <button type="submit" className="creation-reference__submit">
            <span aria-hidden="true">✦</span> Создать персонажа
          </button>
          <button type="button" className="creation-reference__back" onClick={onBack}>
            ← Назад
          </button>
        </div>
      </form>
    </main>
  );
}
