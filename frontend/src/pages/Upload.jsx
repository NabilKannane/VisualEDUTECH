import React from "react";
import { AiOutlineCheckCircle } from "react-icons/ai";
import DropZone from "../components/DropZone";

const STEPS = [
  "Upload a classroom video (one file at a time).",
  "The video is split into images and each face is analysed.",
  "Open the Results page to see emotions and processed images.",
];

export default function Upload() {
  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Upload</h1>
        <p className="text-slate-500 mt-1">Send a video to start a new emotion analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Your video</h2>
          <DropZone />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
          <h2 className="font-semibold text-slate-900 mb-4">How it works</h2>
          <ol className="space-y-4">
            {STEPS.map((step, i) => (
              <li key={step} className="flex gap-3 text-sm text-slate-600">
                <span className="h-6 w-6 shrink-0 rounded-full bg-[#023e8a] text-white text-xs font-medium flex items-center justify-center">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            <AiOutlineCheckCircle className="text-base text-[#023e8a] shrink-0" />
            Supported formats: MP4, AVI, MPEG, OGG, TS, WEBM.
          </div>
        </div>
      </div>
    </div>
  );
}
