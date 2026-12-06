import React from "react";
import ReactDOM from "react-dom/client";
import Legal from "./pages/Legal.jsx";
import { terms } from "./data/legal.js";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Legal doc={terms} other={{ href: "/privacy/", label: "Privacy policy" }} />
  </React.StrictMode>
);
