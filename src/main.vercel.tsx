import React from "react";
import ReactDOM from "react-dom/client";
import { Route } from "./routes/index";
import "./styles.css";

const Game = Route.options.component as React.ComponentType;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Game />
  </React.StrictMode>,
);
