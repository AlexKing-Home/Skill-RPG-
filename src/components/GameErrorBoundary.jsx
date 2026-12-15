import { Component } from "react";

export default class GameErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="screen screen--welcome">
        <section className="welcome-panel fantasy-panel" role="alert">
          <h1>Не удалось открыть игру</h1>
          <p>
            Произошла ошибка интерфейса. Сохранённые данные не удалены. При перезапуске
            несохранённые изменения могут быть потеряны.
          </p>
          <button
            className="secondary-button"
            type="button"
            onClick={() => window.location.reload()}
          >
            Перезапустить игру
          </button>
        </section>
      </main>
    );
  }
}
