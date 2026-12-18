import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import GameErrorBoundary from "./components/GameErrorBoundary.jsx";
import "./styles/foundation.css";
import "./styles/compatibility.css";
import "./styles/navigation.css";
import "./styles/world.css";
import "./styles/character.css";
import "./styles/creation.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GameErrorBoundary>
      <App />
    </GameErrorBoundary>
  </StrictMode>,
);
