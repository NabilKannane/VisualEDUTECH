import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AiOutlineCloudUpload,
  AiOutlineBarChart,
  AiOutlinePicture,
  AiOutlineTeam,
  AiOutlineSmile,
  AiOutlineArrowRight,
  AiOutlineReload,
} from "react-icons/ai";
import { MoonLoader } from "react-spinners";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Mêmes couleurs que le graphique de la page Results
const EMOTIONS = [
  { key: "happy", label: "Happy", color: "#023e8a", text: "#ffffff" },
  { key: "neutral", label: "Neutral", color: "#3B82F6", text: "#ffffff" },
  { key: "sad", label: "Sad", color: "#adb5bd", text: "#1e293b" },
  { key: "cry", label: "Cry", color: "#e63946", text: "#ffffff" },
];

const emotionInfo = (key) =>
  EMOTIONS.find((e) => e.key === key) || { label: key || "—", color: "#e2e8f0", text: "#334155" };

// Transforme la réponse de /api/getvideodata en indicateurs pour le dashboard
function summarize(data) {
  if (!data) return null;
  const images = Array.isArray(data.images) ? data.images : [];
  const frequency = data.emotion_frequency || {};
  let men = 0;
  let women = 0;

  const perImage = images.map((name) => {
    const faces = (Array.isArray(data[name]) ? data[name] : []).map(
      (entry) => Object.values(entry)[0] || {}
    );
    const counts = {};
    faces.forEach((f) => {
      if (f.genre_dominant === "Man") men += 1;
      if (f.genre_dominant === "Woman") women += 1;
      counts[f.emotion_dominante] = (counts[f.emotion_dominante] || 0) + 1;
    });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return { name, faces: faces.length, dominant: dominant ? dominant[0] : null };
  });

  const totalFaces = perImage.reduce((sum, img) => sum + img.faces, 0);
  const totalEmotions = EMOTIONS.reduce((sum, e) => sum + (frequency[e.key] || 0), 0);

  return {
    images: perImage,
    totalFaces,
    men,
    women,
    frequency,
    totalEmotions,
    mostFrequent: data.most_frequent_emotion,
  };
}

function StatCard({ icon, label, value, hint }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
      <div className="h-11 w-11 shrink-0 rounded-xl bg-[#023e8a]/10 text-[#023e8a] text-xl flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900 mt-1 capitalize truncate">{value}</p>
        {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
      </div>
    </div>
  );
}

function ActionCard({ to, icon, title, text }) {
  return (
    <Link
      to={to}
      className="group bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 hover:border-[#023e8a] hover:shadow-md transition"
    >
      <div className="h-12 w-12 shrink-0 rounded-xl bg-[#023e8a] text-white text-2xl flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">{text}</p>
      </div>
      <AiOutlineArrowRight className="text-slate-400 group-hover:text-[#023e8a] group-hover:translate-x-1 transition" />
    </Link>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const load = () => {
    setStatus("loading");
    fetch(`${API_URL}/api/getvideodata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((json) => {
        setData(json);
        setStatus("ready");
      })
      .catch((err) => {
        console.error("Error:", err);
        setStatus("error");
      });
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => summarize(data), [data]);
  const hasData = stats && stats.images.length > 0;

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="rounded-2xl bg-gradient-to-r from-[#023e8a] to-[#0353a4] text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-blue-100 text-sm">Dashboard</p>
          <h1 className="text-2xl md:text-3xl font-semibold mt-1">Welcome to your control space</h1>
          <p className="text-blue-100 mt-2 text-sm md:text-base">
            Upload a classroom video and follow the emotions detected on each face.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 self-start md:self-auto bg-white text-[#023e8a] font-medium px-5 py-2.5 rounded-xl hover:bg-blue-50 transition"
        >
          <AiOutlineCloudUpload className="text-lg" />
          New upload
        </Link>
      </div>

      {status === "loading" && (
        <div className="flex justify-center py-16">
          <MoonLoader color="#023e8a" size={40} />
        </div>
      )}

      {status === "error" && (
        <div className="bg-white rounded-2xl border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900">Unable to load the analysis</p>
            <p className="text-sm text-slate-500">Check that the backend is running on {API_URL}.</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <AiOutlineReload /> Retry
          </button>
        </div>
      )}

      {status === "ready" && (
        <>
          {/* Indicateurs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              icon={<AiOutlinePicture />}
              label="Images analysed"
              value={hasData ? stats.images.length : 0}
              hint="Frames extracted from the last video"
            />
            <StatCard
              icon={<AiOutlineTeam />}
              label="Faces detected"
              value={hasData ? stats.totalFaces : 0}
              hint={
                hasData && stats.images.length
                  ? `≈ ${(stats.totalFaces / stats.images.length).toFixed(1)} per image`
                  : undefined
              }
            />
            <StatCard
              icon={<AiOutlineSmile />}
              label="Dominant emotion"
              value={hasData && stats.mostFrequent ? emotionInfo(stats.mostFrequent).label : "—"}
              hint={
                hasData && stats.totalEmotions && stats.mostFrequent
                  ? `${Math.round(((stats.frequency[stats.mostFrequent] || 0) / stats.totalEmotions) * 100)}% of faces`
                  : undefined
              }
            />
            <StatCard
              icon={<AiOutlineTeam />}
              label="Men / Women"
              value={hasData ? `${stats.men} / ${stats.women}` : "—"}
              hint="Dominant gender per face"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Répartition des émotions */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-slate-900">Emotion distribution</h2>
                <Link to="/results" className="text-sm text-[#023e8a] hover:underline">
                  Detailed results
                </Link>
              </div>
              {hasData && stats.totalEmotions > 0 ? (
                <div className="space-y-4">
                  {EMOTIONS.map((e) => {
                    const count = stats.frequency[e.key] || 0;
                    const pct = Math.round((count / stats.totalEmotions) * 100);
                    return (
                      <div key={e.key}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="flex items-center gap-2 text-slate-700">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.color }} />
                            {e.label}
                          </span>
                          <span className="text-slate-500 tabular-nums">
                            {count} · {pct}%
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, background: e.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No analysis yet. Upload a video to see the emotion distribution.
                </p>
              )}
            </div>

            {/* Accès rapides */}
            <div className="space-y-4">
              <ActionCard
                to="/upload"
                icon={<AiOutlineCloudUpload />}
                title="Upload"
                text="Send a new video or image"
              />
              <ActionCard
                to="/results"
                icon={<AiOutlineBarChart />}
                title="Results"
                text="Charts and processed images"
              />
            </div>
          </div>

          {/* Détail par image */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">Analysed images</h2>
            </div>
            {hasData ? (
              <ul className="divide-y divide-slate-100">
                {stats.images.map((img, i) => {
                  const emo = emotionInfo(img.dominant);
                  return (
                    <li key={img.name} className="px-6 py-3 flex items-center gap-4 text-sm">
                      <span className="h-8 w-8 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center font-medium">
                        {i + 1}
                      </span>
                      <span className="flex-1 min-w-0 truncate text-slate-700">{img.name}</span>
                      <span className="hidden sm:block text-slate-500 w-24 text-right">
                        {img.faces} face{img.faces > 1 ? "s" : ""}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-medium w-20 text-center"
                        style={{ background: emo.color, color: emo.text }}
                      >
                        {emo.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 py-8 text-center">No images analysed yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
