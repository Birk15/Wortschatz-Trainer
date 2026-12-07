import { useState } from "react";
import { getCollectionStore } from "../collection";
import Backup from "../components/Backup";

export default function Add() {
  const [word, setWord] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function save(event) {
    event.preventDefault();
    setMessage(""); setError("");
    try {
      getCollectionStore().add({ word: word.trim(), definition: content.trim() });
      setMessage(`„${word.trim()}“ wurde gespeichert und kann jetzt trainiert werden.`);
      setWord(""); setContent("");
    } catch (err) { setError(err.message); }
  }

  return <main>
    <p className="eyebrow">DEINE SAMMLUNG</p><h1>Neue Wörter, neue Möglichkeiten.</h1>
    <p className="intro">Deine Einträge werden auf diesem Gerät gespeichert. Zusätzliche Wörter erscheinen automatisch in „Eigene Wörter“, in Packungen mit bis zu 20 Wörtern.</p>
    <section className="card"><form onSubmit={save}>
      <label>Wort<input required maxLength={100} value={word} onChange={event => setWord(event.target.value)} placeholder="Zum Beispiel: eloquent" /></label>
      <label>Definition<textarea required maxLength={2000} rows={4} value={content} onChange={event => setContent(event.target.value)} placeholder="Was bedeutet dieses Wort?" /></label>
      <button disabled={!word.trim() || !content.trim()}>Eintrag speichern</button>
    </form>{message && <p className="feedback" role="status">{message}</p>}{error && <p className="error" role="alert">{error}</p>}</section>
    <Backup />
  </main>;
}

