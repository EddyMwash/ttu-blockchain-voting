// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
const ttuLogo = process.env.PUBLIC_URL + "/ttu-logo.jpeg";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Update the favicon to the TTU logo bundled by webpack
try {
  const faviconEl = document.getElementById("site-favicon");
  if (faviconEl) faviconEl.href = ttuLogo;
} catch (e) {
  // fail silently — not critical
}
