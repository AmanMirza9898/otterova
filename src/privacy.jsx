import React from "react";
import ReactDOM from "react-dom/client";
import Legal from "./pages/Legal.jsx";
import { privacy } from "./data/legal.js";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Legal doc={privacy} other={{ href: "/terms/", label: "Terms of use" }} />
  </React.StrictMode>
);
