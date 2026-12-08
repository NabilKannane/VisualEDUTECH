import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AiOutlineReload, AiOutlineCloudUpload } from "react-icons/ai";
import { MoonLoader } from "react-spinners";
import MyChart from "../components/charts/MyChart";
import MyDonut from "../components/charts/MyDonut";
import Carousel from "../components/Carousel";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Card({ title, subtitle, children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-6 ${className}`}>
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export default function Results() {
  const [videoData, setVideoData] = useState(null);
  const [statistic, setStatistic] = useState({ happy: 0, neutral: 0, sad: 0, cry: 0 });
  const [maxFreq, setMaxFreq] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const fetchData = () => {
    setStatus("loading");
    fetch(`${API_URL}/api/getvideodata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        setStatistic(data["emotion_frequency"] || {});
        setMaxFreq(data["most_frequent_emotion"]);
        setVideoData(data["images"] || []);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Error:", error);
        setStatus("error");
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Results</h1>
          <p className="text-slate-500 mt-1">Emotions detected in the last analysed video.</p>
        </div>
        {status === "ready" && maxFreq && (
          <div className="inline-flex items-center gap-2 self-start rounded-xl bg-[#023e8a]/10 px-4 py-2 text-sm text-[#023e8a]">
            Most frequent emotion: <span className="font-semibold capitalize">{maxFreq}</span>
          </div>
        )}
      </div>

      {status === "loading" && (
        <div className="flex justify-center py-16">
          <MoonLoader color="#023e8a" size={40} />
        </div>
      )}

      {status === "error" && (
        <div className="bg-white rounded-2xl border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900">Unable to load the results</p>
            <p className="text-sm text-slate-500">Check that the backend is running on {API_URL}.</p>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-2 border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <AiOutlineReload /> Retry
          </button>
        </div>
      )}

      {status === "ready" && videoData.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="font-semibold text-slate-900">No results yet</p>
          <p className="text-sm text-slate-500 mt-1">Upload a video to start an analysis.</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 mt-5 rounded-xl bg-[#023e8a] px-5 py-2.5 text-white font-medium hover:bg-[#0353a4]"
          >
            <AiOutlineCloudUpload /> Go to Upload
          </Link>
        </div>
      )}

      {status === "ready" && videoData.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <Card title="Statistics" subtitle="Number of faces per emotion" className="lg:col-span-3">
              <MyChart data={statistic} />
            </Card>
            <Card title="Insights" subtitle="Share of each emotion" className="lg:col-span-2">
              <MyDonut data={statistic} />
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card title="Detected faces" subtitle="Images extracted from the video">
              <Carousel data={videoData} />
            </Card>
            <Card title="Histogram equalization" subtitle="Images after contrast processing">
              <Carousel data={videoData} folder="egalisation_histo" />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
