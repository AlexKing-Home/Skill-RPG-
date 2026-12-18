import { useMemo, useState } from "react";
import SkinCard from "../components/SkinCard.jsx";
import CreationClassDetails from "../components/CreationClassDetails.jsx";
import CreationArtSlice from "../components/CreationArtSlice.jsx";
import { creationArt } from "../data/creationReferenceArt.js";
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
      <form className="creation-reference" onSubmit={submit}>
        <header className="creation-reference__header">
          <CreationArtSlice art={creationArt.header} />
          <h1 className="creation-sr-only">Создание персонажа</h1>
          <button
            className="creation-reference__round-back"
            type="button"
            onClick={onBack}
            aria-label="Назад"
          />
        </header>

        <div className="creation-reference__controls">
          <div className="creation-reference__control-row">
            <CreationArtSlice art={creationArt.nickname} />
            <label className="creation-sr-only" htmlFor="nickname">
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
              aria-label="Случайное имя"
              title="Случайное имя"
            />
          </div>
          <div
            className="creation-reference__control-row creation-reference__gender-row"
            role="group"
            aria-label="Пол"
          >
            <CreationArtSlice art={creationArt.gender[gender]} />
            <button
              type="button"
              className="creation-reference__gender creation-reference__gender--male"
              onClick={() => chooseGender("male")}
              aria-pressed={gender === "male"}
              aria-label="Мужской"
            />
            <button
              type="button"
              className="creation-reference__gender creation-reference__gender--female"
              onClick={() => chooseGender("female")}
              aria-pressed={gender === "female"}
              aria-label="Женский"
            />
          </div>
        </div>

        <section className="creation-reference__classes" aria-labelledby="creation-class-title">
          <h2 id="creation-class-title" className="creation-reference__section-heading">
            <CreationArtSlice art={creationArt.heading} />
            <span className="creation-sr-only">Выберите класс / внешность</span>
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
            <CreationArtSlice art={creationArt.submit} />
            <span className="creation-sr-only">Создать персонажа</span>
          </button>
          <button type="button" className="creation-reference__back" onClick={onBack}>
            <CreationArtSlice art={creationArt.back} />
            <span className="creation-sr-only">Назад</span>
          </button>
        </div>
        <CreationArtSlice art={creationArt.bottom} className="creation-reference__bottom" />
      </form>
    </main>
  );
}
