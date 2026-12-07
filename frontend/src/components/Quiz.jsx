import { useState } from "react";
import { evaluateAnswers } from "../quiz";
import { pickWord } from "../packs";

export default function Quiz({ words }) {
  const [data, setData] = useState(() => pickWord(words));
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);

  function next() {
    setData(pickWord(words, data.word));
    setAnswer("");
    setResult(null);
  }

  function check(event) {
    event.preventDefault();
    if (result !== null || !answer.trim()) return;
    setResult(evaluateAnswers([answer], [data.word])[0]);
  }

  return <section className="card" aria-label="Übung">
    <p className="eyebrow">WELCHES WORT IST GESUCHT?</p>
    <h3>Erkennst du die Bedeutung?</h3>
    <p className="prompt">{data.definition}</p>
    <form onSubmit={check}>
      <label>Deine Antwort
        <input autoComplete="off" autoCapitalize="none" spellCheck={false} value={answer} readOnly={result !== null} maxLength={100}
          className={result === null ? "" : result ? "correct" : "incorrect"}
          onChange={event => setAnswer(event.target.value)} placeholder="Passendes Wort eingeben …" />
      </label>
      {result === null && <button type="submit" disabled={!answer.trim()}>Antwort prüfen</button>}
    </form>
    {result !== null && <div className="feedback" role="status">
      <strong>{result ? "Richtig! Gut gemacht." : "Noch nicht ganz – lerne das Wort kennen."}</strong>
      <p>Richtige Lösung: <b>{data.word}</b></p>
      <button onClick={next}>Nächste Aufgabe →</button>
    </div>}
    <p className="hint">Nur Wörter dieser Packung werden abgefragt. Groß- und Kleinschreibung spielt keine Rolle.</p>
  </section>;
}

