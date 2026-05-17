"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "./ui";

export function VoiceInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valueAtStartRef = useRef("");
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    onChangeRef.current = onChange;
    valueRef.current = value;
  }, [onChange, value]);

  useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setVoiceEnabled(Boolean(d.aiEnabled)))
      .catch(() => setVoiceEnabled(false));
  }, []);

  const mergeTranscript = useCallback((spoken: string) => {
    const base = valueAtStartRef.current;
    const merged = base ? `${base} ${spoken}`.trim() : spoken;
    onChangeRef.current(merged);
  }, []);

  const releaseMediaStream = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
  }, []);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      releaseMediaStream();
      setRecording(false);
    }
  }, [releaseMediaStream]);

  const startRecording = useCallback(async () => {
    if (disabled || transcribing || !voiceEnabled) return;

    setError(null);
    valueAtStartRef.current = valueRef.current;

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        releaseMediaStream();
        setRecording(false);
        mediaRecorderRef.current = null;

        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        audioChunksRef.current = [];

        if (blob.size < 1000) {
          setError("Recording too short. Speak for at least 3 seconds, then stop.");
          return;
        }

        setTranscribing(true);
        try {
          const formData = new FormData();
          formData.append("audio", blob, "recording.webm");
          const res = await fetch("/api/transcribe", { method: "POST", body: formData });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Transcription failed.");
            return;
          }
          if (data.text) mergeTranscript(data.text);
        } catch {
          setError("Could not reach transcription service. Check your internet connection.");
        } finally {
          setTranscribing(false);
        }
      };

      recorder.onerror = () => {
        setError("Recording failed. Try again.");
        stopRecording();
      };

      recorder.start(250);
      setRecording(true);
    } catch {
      setError(
        "Microphone blocked. Click the lock icon in your address bar → Microphone → Allow."
      );
    }
  }, [
    disabled,
    transcribing,
    voiceEnabled,
    mergeTranscript,
    releaseMediaStream,
    stopRecording,
  ]);

  const handleToggle = useCallback(() => {
    if (recording) {
      stopRecording();
    } else {
      void startRecording();
    }
  }, [recording, startRecording, stopRecording]);

  if (!mounted) return null;

  const busy = disabled || transcribing;

  if (!voiceEnabled) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
        <p className="font-medium">Voice answers need an OpenAI API key</p>
        <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-amber-200/90">
          <li>
            Get a key at{" "}
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              platform.openai.com/api-keys
            </a>
          </li>
          <li>
            Open <code className="rounded bg-black/30 px-1">.env</code> in the project folder
          </li>
          <li>
            Set <code className="rounded bg-black/30 px-1">OPENAI_API_KEY=sk-...</code>
          </li>
          <li>
            Restart the server: <code className="rounded bg-black/30 px-1">npm run dev</code>
          </li>
          <li>Refresh this page — &quot;Speak answer&quot; will appear</li>
        </ol>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant={recording ? "primary" : "secondary"}
        onClick={handleToggle}
        disabled={busy}
        className="gap-2"
      >
        <span
          className={`h-2 w-2 rounded-full ${recording ? "animate-pulse bg-red-400" : "bg-slate-500"}`}
        />
        {transcribing
          ? "Transcribing…"
          : recording
            ? "Stop & transcribe"
            : "Speak answer"}
      </Button>

      {recording && (
        <p className="text-xs text-red-300">
          Recording… speak your full answer, then click Stop & transcribe.
        </p>
      )}
      {!recording && !transcribing && !error && (
        <p className="text-xs text-slate-500">
          Uses your mic + AI transcription (no Google speech needed).
        </p>
      )}
      {error && <p className="max-w-sm text-xs text-amber-400">{error}</p>}
    </div>
  );
}

export function speakText(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}
