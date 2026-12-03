import { useCallback, useEffect, useRef, useState } from "react";

const pageForHash = hash => ["#studio", "#quiz", "#marketplace"].includes(hash) ? hash : "#home";

export default function usePageTransition() {
  const [page, setPage] = useState(() => ({ route: pageForHash(location.hash), id: 0 }));
  const [transition, setTransition] = useState(null);
  const pending = useRef(null);
  const timers = useRef([]);
  const sequence = useRef(0);
  const destination = useRef(page.route);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const finish = useCallback(id => {
    const current = pending.current;
    if (!current || current.id !== id || current.finishing) return;
    current.finishing = true;
    const remaining = Math.max(0, current.minimum - (performance.now() - current.started));
    timers.current.push(setTimeout(() => {
      if (pending.current?.id !== id) return;
      setTransition(value => ({ ...value, phase: "complete" }));
      timers.current.push(setTimeout(() => {
        if (pending.current?.id !== id) return;
        setTransition(value => ({ ...value, phase: "leaving" }));
        timers.current.push(setTimeout(() => {
          if (pending.current?.id !== id) return;
          pending.current = null;
          setTransition(null);
        }, current.reduced ? 0 : 600));
      }, current.reduced ? 0 : 250));
    }, remaining));
  }, []);

  useEffect(() => {
    function navigate() {
      const next = pageForHash(location.hash);
      if (next === destination.current) return;
      destination.current = next;
      const alreadyCovered = Boolean(pending.current);
      clearTimers();
      const id = ++sequence.current;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      pending.current = { id, reduced, minimum: reduced ? 0 : 2100, started: performance.now() };
      setTransition({ destination: next, phase: alreadyCovered ? "loading" : "covering" });
      timers.current.push(setTimeout(() => {
        setPage({ route: next, id });
        window.scrollTo(0, 0);
        setTransition({ destination: next, phase: "loading" });
      }, reduced || alreadyCovered ? 0 : 240));
      // Never trap navigation if a renderer cannot report readiness.
      timers.current.push(setTimeout(() => finish(id), 8000));
    }
    window.addEventListener("hashchange", navigate);
    return () => { window.removeEventListener("hashchange", navigate); clearTimers(); };
  }, [clearTimers, finish]);

  useEffect(() => {
    if (transition || !page.id) return;
    const heading = document.querySelector("main h1");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }, [transition, page.id]);

  const onReady = useCallback(() => finish(page.id), [finish, page.id]);
  return { route: page.route, transition, onReady };
}
