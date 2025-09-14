import { useEffect, useState } from "react";
import axios from "axios";
import VizCanvas from "./VizCanvas.jsx";

const API = "http://localhost:4000/api";

export default function App() {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    axios.get(`${API}/questions`).then(({ data }) => setHistory(data));
  }, []);

  useEffect(() => {
    const es = new EventSource(`${API}/events`);
    es.addEventListener("answer", (e) => {
      const payload = JSON.parse(e.data);
      setHistory((prev) => {
        const next = [...prev];
        const idx = next.findIndex((q) => q.id === payload.questionId);
        if (idx >= 0) next[idx].answerId = payload.answer.id;
        else
          next.unshift({
            id: payload.questionId,
            userId: "u1",
            question: "(stream)",
            answerId: payload.answer.id,
          });
        return [...next];
      });
      setCurrentAnswer(payload.answer);
    });
    return () => es.close();
  }, []);

  async function submitQuestion(e) {
    e.preventDefault();
    if (!question.trim()) return;
    const body = { userId: "u1", question };
    const { data } = await axios.post(`${API}/questions`, body);
    const ans = await axios.get(`${API}/answers/${data.answerId}`);
    setCurrentAnswer(ans.data);
    setHistory((h) => [
      { id: data.questionId, userId: "u1", question, answerId: data.answerId },
      ...h,
    ]);
    setQuestion("");
    setPlaying(true);
  }

  async function openFromHistory(answerId) {
    if (!answerId) return;
    const ans = await axios.get(`${API}/answers/${answerId}`);
    setCurrentAnswer(ans.data);
    setPlaying(true);
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        height: "100vh",
      }}
    >
      {/* Left: Visualization */}
      <div style={{ borderRight: "1px solid #ddd", padding: 16 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <button onClick={() => setPlaying(true)}>Play</button>
          <button onClick={() => setPlaying(false)}>Pause</button>
        </div>
        <VizCanvas answer={currentAnswer} playing={playing} />
      </div>

      {/* Right: Chat */}
      <div
        style={{
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <form onSubmit={submitQuestion} style={{ display: "flex", gap: 8 }}>
          <input
            style={{ flex: 1, padding: 8 }}
            placeholder="Ask something..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>

        <div
          style={{
            border: "1px solid #eee",
            padding: 12,
            borderRadius: 8,
            minHeight: 100,
          }}
        >
          <b>Explanation</b>
          <div style={{ marginTop: 8 }}>
            {currentAnswer?.text ||
              "Ask a question to see the explanation here."}
          </div>
        </div>

        <div>
          <b>History</b>
          <button
          onClick={() => setHistory([])}
          style={{ marginLeft: 8, padding: "2px 6px" }}
          >
            Clear
          </button>
          <ul style={{ listStyle: "none", padding: 0, marginTop: 8 }}>
            {history.map((h) => (
              <li
                key={h.id}
                style={{
                  border: "1px solid #eee",
                  borderRadius: 6,
                  padding: 6,
                  marginBottom: 6,
                }}
              >
                <div>
                  <b>Q:</b> {h.question}
                </div>
                {h.answerId ? (
                  <button onClick={() => openFromHistory(h.answerId)}>
                    Open Answer
                  </button>
                ) : (
                  <em>Waiting...</em>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}