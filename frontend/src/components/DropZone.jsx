import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-toastify";
import { AiOutlineCloudUpload, AiOutlineVideoCamera, AiOutlineClose } from "react-icons/ai";
import { ClipLoader } from "react-spinners";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const toastOptions = {
  position: "bottom-right",
  autoClose: 5000,
  pauseOnHover: true,
  draggable: true,
  theme: "light",
};

const formatSize = (bytes) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

export default function DropZone() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (acceptedFiles?.length) setFile(acceptedFiles[0]);
    if (rejectedFiles?.length) toast.warning("This file type is not supported", toastOptions);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "video/x-msvideo": [],
      "video/mp4": [],
      "video/mpeg": [],
      "video/ogg": [],
      "video/mp2t": [],
      "video/webm": [],
    },
    multiple: false,
    onDrop,
  });

  const handleUpload = () => {
    if (!file) {
      toast.warning("You didn't select a file", toastOptions);
      return;
    }
    const formData = new FormData();
    formData.append("video", file);

    setUploading(true);
    fetch(`${API_URL}/upload`, { method: "POST", body: formData })
      .then((res) => {
        if (res.ok) {
          toast.success("Upload successful!", toastOptions);
          setFile(null);
        } else if (res.status === 400) {
          toast.warning("You didn't upload anything", toastOptions);
        } else {
          toast.error("Upload failed!", toastOptions);
        }
      })
      .catch((err) => {
        console.error("Error occured", err);
        toast.error("Upload failed!", toastOptions);
      })
      .finally(() => setUploading(false));
  };

  return (
    <div className="space-y-5">
      <div
        {...getRootProps({
          className: `flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-14 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-[#023e8a] bg-[#023e8a]/5"
              : "border-slate-300 bg-slate-50 hover:border-[#023e8a] hover:bg-[#023e8a]/5"
          }`,
        })}
      >
        <input {...getInputProps({ name: "file" })} />
        <div className="h-14 w-14 rounded-2xl bg-[#023e8a]/10 text-[#023e8a] text-3xl flex items-center justify-center">
          <AiOutlineCloudUpload />
        </div>
        <p className="font-medium text-slate-900">
          {isDragActive ? "Drop the video here…" : "Drag & drop a video here"}
        </p>
        <p className="text-sm text-slate-500">
          or <span className="text-[#023e8a] font-medium">browse your files</span> · MP4, AVI, MPEG, OGG, WEBM
        </p>
      </div>

      {file && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 text-slate-600 text-xl flex items-center justify-center">
            <AiOutlineVideoCamera />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
            <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => setFile(null)}
            disabled={uploading}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Remove file"
          >
            <AiOutlineClose />
          </button>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#023e8a] px-6 py-2.5 text-white font-medium hover:bg-[#0353a4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {uploading ? <ClipLoader size={16} color="#ffffff" /> : <AiOutlineCloudUpload className="text-lg" />}
          {uploading ? "Uploading…" : "Upload"}
        </button>
      </div>
    </div>
  );
}
