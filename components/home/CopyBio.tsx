"use client";

import { useState } from "react";

/** Biographie courte, à copier d'un clic. */
export function CopyBio({ text }: { text: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Biographie copiée.");
    } catch {
      setMessage("Copie impossible : sélectionne le texte.");
    }
  }

  return (
    <div className="k-bio">
      <p>{text}</p>
      <button type="button" className="k-button k-button-dark" onClick={copy}>Copier la biographie</button>
      <span role="status">{message}</span>
    </div>
  );
}
