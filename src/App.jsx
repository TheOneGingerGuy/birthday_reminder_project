import { useState, useEffect } from "react";
import { getBirthdayStatus, formatCountdown } from "./birthdayUtils";
import "./App.css";

const BIRTHDAYS_KEY = "birthdays";
const DISMISSED_KEY = "dismissedAlerts";
const DAY_MS = 24 * 60 * 60 * 1000;

function loadJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [birthdays, setBirthdays] = useState(() => loadJSON(BIRTHDAYS_KEY, []));

  const [dismissed, setDismissed] = useState(() => loadJSON(DISMISSED_KEY, {}));

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    console.log("start");
    const intervalId = setInterval(() => {
      console.log("tick");
      setNow(Date.now());
    }, 1000);
    return () => {
      console.log("stop");
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(BIRTHDAYS_KEY, JSON.stringify(birthdays));
  }, [birthdays]);

  useEffect(() => {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissed));
  }, [dismissed]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !date || !time) return;
    const id = birthdays.reduce((max, b) => Math.max(max, b.id), -1) + 1;
    setBirthdays([...birthdays, { id, name: name.trim(), date, time }]);
    setName("");
    setDate("");
    setTime("");
  }

  function handleDelete(id) {
    setBirthdays(birthdays.filter((b) => b.id !== id));
    const { [id]: _removed, ...rest } = dismissed;
    setDismissed(rest);
  }

  function handleDismiss(id) {
    setDismissed({ ...dismissed, [id]: Date.now() });
  }

  const rows = birthdays
    .map((b) => ({ ...b, ...getBirthdayStatus(b, now) }))
    .sort((a, b) => {
      if (a.isToday !== b.isToday) return a.isToday ? -1 : 1;
      return a.msLeft - b.msLeft;
    });

  const alerts = rows.filter(
    (b) => b.isToday && !(dismissed[b.id] && now - dismissed[b.id] < DAY_MS)
  );

  return (
    <main className="app">
      <h1>Birthday Countdown</h1>

      {alerts.length > 0 && (
        <section className="alerts" aria-live="polite">
          {alerts.map((b) => (
            <div className="alert" key={b.id} role="alert">
              <span>🎉 It's {b.name}'s birthday!</span>
              <button onClick={() => handleDismiss(b.id)}>Dismiss</button>
            </div>
          ))}
        </section>
      )}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </label>
        <button type="submit">Add birthday</button>
      </form>

      {rows.length === 0 ? (
        <p className="empty">No birthdays yet. Add one above.</p>
      ) : (
        <ul className="list">
          {rows.map((b) => (
            <li key={b.id} className={b.isToday ? "today" : ""}>
              <div>
                <strong>{b.name}</strong>
                <span className="meta">
                  {b.date.slice(5)} at {b.time}
                </span>
              </div>
              <span className="countdown">
                {b.isToday ? "Happy birthday!" : formatCountdown(b.msLeft)}
              </span>
              <button onClick={() => handleDelete(b.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
