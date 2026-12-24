"use client";

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Deck, type DeckResult } from "./Deck";
import { Intro } from "./Intro";
import { Quiz } from "./Quiz";
import { Results } from "./Results";
import { Calculating, EmptyDeck } from "./Screens";
import { buildMatches, INITIAL_PREFS, type Prefs, type Scored } from "./match-data";
import { loadPool } from "./pool-client";

type Stage = "intro" | "quiz" | "calc" | "deck" | "results";

/** Flujo del Match: portada → cuestionario → cálculo → mazo → resultados (App). */
export function MatchClient() {
  const [stage, setStage] = useState<Stage>("intro");
  const [prefs, setPrefsRaw] = useState<Prefs>(INITIAL_PREFS);
  const [cards, setCards] = useState<Scored[]>([]);
  const [result, setResult] = useState<DeckResult | null>(null);
  const runRef = useRef(0);

  // Al cambiar la operación, el presupuesto vuelve a un valor razonable para su rango.
  const setPrefs = useCallback<Dispatch<SetStateAction<Prefs>>>(
    (action) =>
      setPrefsRaw((prev) => {
        const p = typeof action === "function" ? action(prev) : action;
        if (p.op === prev.op) return p;
        if (p.op === "Arriendo" && p.budget > 350) return { ...p, budget: 120 };
        if (p.op === "Venta" && p.budget < 1000) return { ...p, budget: 40000 };
        return p;
      }),
    [],
  );

  // Cada pantalla nueva arranca arriba.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage]);

  const finishQuiz = () => {
    const run = ++runRef.current;
    setStage("calc");
    // Mínimo 1,2 s de «Buscando tu match…», como el original.
    const minDelay = new Promise<void>((r) => setTimeout(r, 1200));
    Promise.all([loadPool(prefs), minDelay]).then(([pool]) => {
      if (run !== runRef.current) return;
      setCards(buildMatches(prefs, pool ?? []));
      setStage("deck");
    });
  };

  const onComplete = useCallback((r: DeckResult) => {
    setResult(r);
    setStage("results");
  }, []);

  const restart = () => {
    runRef.current++;
    setResult(null);
    setPrefs(INITIAL_PREFS);
    setStage("quiz");
  };

  switch (stage) {
    case "intro":
      return <Intro onStart={() => setStage("quiz")} />;
    case "quiz":
      return <Quiz prefs={prefs} setPrefs={setPrefs} onFinish={finishQuiz} onExit={() => setStage("intro")} />;
    case "calc":
      return <Calculating />;
    case "deck":
      return cards.length ? (
        <Deck cards={cards} onComplete={onComplete} />
      ) : (
        <EmptyDeck onRestart={() => setStage("quiz")} />
      );
    case "results":
      return result ? <Results result={result} onRestart={restart} /> : null;
  }
}
