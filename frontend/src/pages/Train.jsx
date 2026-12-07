import { useState } from "react";
import { getPacks } from "../collection";
import Quiz from "../components/Quiz";

function loadPacks() {
  try { return { packs: getPacks(), error: "" }; }
  catch (error) { return { packs: [], error: error.message }; }
}

export default function Train() {
  const [mode, setMode] = useState("train");
  const [selectedId, setSelectedId] = useState(null);
  const [{ packs, error }, setCollection] = useState(loadPacks);
  const selected = packs.find(pack => pack.id === selectedId);
  const total = packs.reduce((sum, pack) => sum + pack.words.length, 0);

  function switchMode(nextMode) {
    setMode(nextMode);
    setSelectedId(null);
  }

  return <main>
    <p className="eyebrow">JEDES WORT ZÄHLT</p>
    <h1>Dein Wortschatz. Packung für Packung.</h1>
    <p className="intro">Lerne in kleinen Schritten oder schlage die Bedeutungen in deiner Sammlung nach.</p>
    <div className="tabs" aria-label="Ansicht">
      <button aria-pressed={mode === "train"} onClick={() => switchMode("train")}>Wörter abfragen</button>
      <button aria-pressed={mode === "browse"} onClick={() => switchMode("browse")}>Alle Wörter ansehen</button>
    </div>
    {error ? <section className="card" role="alert"><p>{error}</p><button onClick={() => setCollection(loadPacks())}>Erneut versuchen</button></section>
      : selected ? <>
        <button className="back-button" onClick={() => setSelectedId(null)}>← Alle Packungen</button>
        <div className="pack-heading"><p className="eyebrow">{selected.words.length} WÖRTER</p><h2>{selected.title}</h2></div>
        {mode === "train" ? <Quiz key={selected.id} words={selected.words} /> : <section className="card" aria-label={`Wörter in ${selected.title}`}>
          <dl className="word-list">{selected.words.map(entry => <div key={entry.word}><dt>{entry.word}</dt><dd>{entry.definition}</dd></div>)}</dl>
          <button onClick={() => setMode("train")}>Diese Packung trainieren →</button>
        </section>}
      </> : <>
        <div className="pack-heading"><h2>{mode === "train" ? "Welche Packung möchtest du üben?" : "Welche Packung möchtest du ansehen?"}</h2>
          <p className="hint">{total} Wörter · {packs.length} Packungen · bis zu 20 Wörter pro Packung</p></div>
        {!packs.length && <p className="card">Noch keine Wörter vorhanden. Ergänze deine Sammlung unter „Hinzufügen“.</p>}
        <div className="pack-grid">{packs.map((pack, index) => <button className="pack-card" key={pack.id} onClick={() => setSelectedId(pack.id)}>
          <span className="eyebrow">PACKUNG {index + 1} · {pack.words.length} WÖRTER</span>
          <span className="pack-title">{pack.title}</span>
          <span className="pack-action">{mode === "train" ? "Abfrage starten" : "Wörter & Definitionen ansehen"} →</span>
        </button>)}</div>
      </>}
  </main>;
}

