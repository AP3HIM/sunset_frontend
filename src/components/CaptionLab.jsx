import { useState, useRef } from "react";
import "../css/CaptionLab.css";

const FREE_ROLLS = 3;
const ROLLS_KEY = "sunsetCaptionRolls";

// Swap this for a fetch() to your caption endpoint later.
// It should return an array of 10 caption strings for a topic.
const SAMPLES = {
  "Crazy NFL play": [
    "Absurd play. Rewind it twice. #NFL #fyp #watchnow",
    "Nobody had this on their bingo card. #NFL #football #insane",
    "Tell me you didn't just rewatch that. #NFLhighlights #fyp",
    "The stadium lost it. So did I. #NFL #gameday #clutch",
    "That's not a play, that's a movie scene. #football #viral",
    "Sunday just got interesting. #NFL #highlights #fyp",
    "Defense: confused. Offense: thriving. #NFL #touchdown",
    "I'm still processing this one. #NFL #gamechanging #fyp",
    "Run it back. Please. #NFL #replay #footballtiktok",
    "Highlight of the season? Argue with me. #NFL #topplays",
  ],
  "New gym PR": [
    "Heavy things went up. I'm happy. #gym #PR #fyp",
    "Months of work, one lift. #personalrecord #gymtok",
    "My old PR just got embarrassed. #lifting #progress",
    "Didn't think I had it. I did. #gym #strong #fyp",
    "Small gains add up. This is one of them. #fitness #PR",
    "Chalk, focus, send it. #deadlift #gymmotivation",
    "Day 1 me would be shocked. #progress #gymjourney",
    "Slow week, big lift. #strength #gymtok #fyp",
    "PR day hits different. #gym #newPR #grind",
    "Not done yet. #lifting #gymlife #progress",
  ],
  "Golden hour timelapse": [
    "Same sky, different every night. #goldenhour #timelapse",
    "Some days end better than they start. #sunset #fyp",
    "Press play and breathe. #sunsettimelapse #calm",
    "Chasing the last light. #goldenhour #aesthetic",
    "Sky said show off tonight. #sunset #nature #fyp",
    "Ten seconds of peace. #timelapse #sunsetvibes",
    "Evening colors never miss. #goldenhour #viral",
    "Worth stopping for. #sunset #skyphotography #fyp",
    "Watch it fade. #timelapse #dusk #peaceful",
    "Today ended beautifully. #sunset #goodnight",
  ],
  "Day in my life": [
    "A normal day, made a little better. #dayinmylife #fyp",
    "Come along for the day. #ditl #vlog #routine",
    "Not perfect, just real. #dayinmylife #relatable",
    "Coffee, work, repeat. Here's the middle part. #ditl #fyp",
    "Small moments, big picture. #dayinmylife #vlog",
    "This is what Tuesday looks like. #routine #ditl",
    "Unfiltered and caffeinated. #dayinmylife #creator",
    "Here's how I spend my days. #ditl #dailyvlog #fyp",
    "Between the busy parts. #dayinmylife #relatable",
    "Show up, film it, repeat. #creatorlife #ditl",
  ],
};
const TOPICS = Object.keys(SAMPLES);

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const readRolls = () => {
  try { return parseInt(localStorage.getItem(ROLLS_KEY) || "0", 10); } catch { return 0; }
};
const writeRolls = (n) => {
  try { localStorage.setItem(ROLLS_KEY, String(n)); } catch {}
};

// Decorative only: floating digits in the background.
const makeDigits = () =>
  Array.from({ length: 22 }, (_, i) => ({
    id: i,
    text: Math.random().toString(2).slice(2, 2 + 6 + Math.floor(Math.random() * 6)),
    left: Math.random() * 100,
    delay: Math.random() * -20,
    dur: 14 + Math.random() * 16,
  }));

export default function CaptionLab() {
  const [digits] = useState(makeDigits);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [rollsUsed, setRollsUsed] = useState(readRolls);
  const [shown, setShown] = useState([]);
  const [copied, setCopied] = useState(null);
  const deck = useRef({ topic: null, cards: [], index: 0 });

  const rollsLeft = Math.max(0, FREE_ROLLS - rollsUsed);

  const roll = () => {
    if (rollsLeft === 0) return;
    if (deck.current.topic !== topic || deck.current.index + 3 > 10) {
      deck.current = { topic, cards: shuffle(SAMPLES[topic]), index: 0 };
    }
    const { cards, index } = deck.current;
    setShown(cards.slice(index, index + 3));
    deck.current.index = index + 3;
    const used = rollsUsed + 1;
    setRollsUsed(used);
    writeRolls(used);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1400);
    } catch {}
  };

  return (
    <section className="cl-section" id="caption-lab">
      <div className="cl-sky" aria-hidden="true">
        {digits.map((d) => (
          <span
            key={d.id}
            className="cl-digit"
            style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }}
          >
            {d.text}
          </span>
        ))}
      </div>

      <div className="cl-inner">
        <span className="cl-eyebrow">Caption lab</span>
        <h2 className="cl-title">
          Never stare at a blank <em>caption box</em> again.
        </h2>
        <p className="cl-sub">
          Pick a video idea and roll. You get captions with hashtags, three at a time.
          These are sample outputs so you can see the style. Inside the app, Sunset
          writes captions for your own videos.
        </p>

        <div className="cl-panel">
          <div className="cl-panel-head">
            <span className="cl-hud">SAMPLE OUTPUT</span>
            <span className="cl-hud">
              ROLLS LEFT <b>{rollsLeft}</b>/{FREE_ROLLS}
            </span>
          </div>

          <div className="cl-chips">
            {TOPICS.map((t) => (
              <button
                key={t}
                className={`cl-chip ${t === topic ? "is-active" : ""}`}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="cl-results">
            {shown.length === 0 ? (
              <p className="cl-empty">Choose a topic, then hit Roll.</p>
            ) : (
              shown.map((c) => (
                <button key={c} className="cl-caption" onClick={() => copy(c)}>
                  <span>{c}</span>
                  <small>{copied === c ? "Copied!" : "Copy"}</small>
                </button>
              ))
            )}
          </div>

          {rollsLeft > 0 ? (
            <button className="cl-roll" onClick={roll}>
              Roll captions
            </button>
          ) : (
            <div className="cl-cta">
              <h3>Want captions for your own videos?</h3>
              <p>
                Create a free account, download Sunset, and write captions for your own
                posts. Upgrade later if you want more.
              </p>
              <a href="/register" className="cl-roll cl-roll--link">Get started free</a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}