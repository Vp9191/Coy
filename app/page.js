"use client";
import { useEffect, useRef, useState } from "react";

const THRESHOLD = 100;

export default function Page() {
  const [tab, setTab] = useState("discover");
  return (
    <div className="app">
      <div className="main">
        {tab === "home" ? <div /> : <Discover />}
      </div>
      <nav className="tabbar">
        <button className={tab === "home" ? "on" : ""} onClick={() => setTab("home")}>Home</button>
        <button className={tab === "discover" ? "on" : ""} onClick={() => setTab("discover")}>Discover</button>
      </nav>
    </div>
  );
}

function Discover() {
  const [view, setView] = useState("swipe");
  const [matchedProfile, setMatchedProfile] = useState(null);
  return (
    <>
      <div className="seg">
        <button className={view === "swipe" ? "on" : ""} onClick={() => setView("swipe")}>Swipe</button>
        <button className={view === "matches" ? "on" : ""} onClick={() => setView("matches")}>Matches</button>
      </div>
      {view === "swipe" ? <Swipe onMatch={setMatchedProfile} /> : <Matches />}
      {matchedProfile && (
        <div className="overlay">
          <h1>It&apos;s a match! 🎉</h1>
          <img src={matchedProfile.photo} alt="" />
          <p>You and {matchedProfile.name} liked each other.</p>
          <button className="solid" onClick={() => { setMatchedProfile(null); setView("matches"); }}>View matches</button>
          <button className="ghost" onClick={() => setMatchedProfile(null)}>Keep swiping</button>
        </div>
      )}
    </>
  );
}

function Swipe({ onMatch }) {
  const [deck, setDeck] = useState(null);
  const [dx, setDx] = useState(0);
  const [exit, setExit] = useState(null);
  const [error, setError] = useState("");
  const start = useRef(null);

  useEffect(() => {
    fetch("/api/feed").then((r) => r.json()).then((d) => setDeck(d.profiles)).catch(() => setError("Couldn't load profiles."));
  }, []);

  const top = deck?.[0];

  async function commit(direction) {
    if (!top || exit) return;
    setExit(direction);
    const id = top.id;
    let result = null;
    try {
      const res = await fetch("/api/swipe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: id, direction }),
      });
      result = await res.json();
    } catch { setError("Swipe failed. Try again."); }
    setTimeout(() => {
      setDeck((d) => d.filter((p) => p.id !== id));
      setExit(null); setDx(0);
      if (result?.match) onMatch(result.profile);
    }, 250);
  }

  const down = (e) => { if (exit) return; start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (start.current !== null) setDx(e.clientX - start.current); };
  const up = () => {
    if (start.current === null) return;
    start.current = null;
    if (dx > THRESHOLD) commit("like");
    else if (dx < -THRESHOLD) commit("pass");
    else setDx(0);
  };

  if (error) return <div className="empty">{error}</div>;
  if (!deck) return <div className="empty">Loading…</div>;
  if (!top) return (
    <div className="empty">
      <div className="big">✨</div>
      <h3>You&apos;re all caught up</h3>
      <p>No more profiles for now. Check your Matches or come back later.</p>
    </div>
  );

  const x = exit === "like" ? 600 : exit === "pass" ? -600 : dx;
  const next = deck[1];
  return (
    <>
      <div className="deck">
        {next && <div className="card behind" style={{ backgroundImage: `url(${next.photo})` }} />}
        <div
          className="card"
          key={top.id}
          style={{
            backgroundImage: `url(${top.photo})`,
            transform: `translateX(${x}px) rotate(${x / 20}deg)`,
            transition: start.current !== null ? "none" : "transform .25s ease",
          }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        >
          <div className="stamp like" style={{ opacity: Math.min(Math.max(x, 0) / THRESHOLD, 1) }}>LIKE</div>
          <div className="stamp nope" style={{ opacity: Math.min(Math.max(-x, 0) / THRESHOLD, 1) }}>NOPE</div>
          <div className="info">
            <h2>{top.name}, {top.age}</h2>
            <p>📍 {top.place}</p>
            <p>{top.bio}</p>
            <div className="tags">{top.interests.map((i) => <span key={i}>{i}</span>)}</div>
          </div>
        </div>
      </div>
      <div className="btns">
        <button aria-label="Pass" disabled={!!exit} onClick={() => commit("pass")}>✕</button>
        <button aria-label="Like" disabled={!!exit} onClick={() => commit("like")}>♥</button>
      </div>
    </>
  );
}

function Matches() {
  const [matches, setMatches] = useState(null);
  useEffect(() => { fetch("/api/matches").then((r) => r.json()).then((d) => setMatches(d.matches)); }, []);
  if (!matches) return <div className="empty">Loading…</div>;
  if (!matches.length) return <div className="empty"><div className="big">💌</div><h3>No matches yet</h3><p>Matches appear only when you both like each other.</p></div>;
  return (
    <div className="grid">
      {matches.map((m) => (
        <div key={m.id} className="mcard" style={{ backgroundImage: `url(${m.photo})` }}>
          <div>{m.name}, {m.age}</div>
        </div>
      ))}
    </div>
  );
}
