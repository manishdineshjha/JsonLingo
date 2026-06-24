"use client";

import Editor from "@monaco-editor/react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiZap, FiGlobe } from "react-icons/fi";
import { countStrings } from "@/utils/jsonStats";
import { api } from "../services/api";
import { useFingerprint } from "../hooks/useFingerprint";

import ProgressBar from "../components/ProgressBar";
import ActivityFeed from "../components/ActivityFeed";
import ResultViewer from "../components/ResultViewer";
import UpgradeModal from "../components/UpgradeModal";
import RecoveryModal from "../components/RecoveryModal";
import JsonUpload from "../components/JsonUpload";

const LANGUAGES = [
  "French",
  "German",
  "Spanish",
  "Italian",
  "Japanese",
  "Hindi",
];

export default function Home() {
  const fingerprint = useFingerprint();

  const [json, setJson] = useState(`{
  "home": {
    "title": "Welcome",
    "description": "Welcome to our application"
  }
}`);

  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    "French",
  ]);

  const [queueId, setQueueId] = useState("");

  const [progress, setProgress] = useState(0);

  const [result, setResult] = useState<any>(null);

  const [logs, setLogs] = useState<string[]>([]);

  const [credits, setCredits] = useState(10);

  const [tier, setTier] = useState("free");

  const [email, setEmail] = useState("");

  const [emailVerified, setEmailVerified] = useState(false);

  const [showUpgrade, setShowUpgrade] = useState(false);

  const [showRecovery, setShowRecovery] = useState(false);

  const [loading, setLoading] = useState(false);

  const [stats, setStats] =
  useState({
    valid: true,
    strings: 0,
  });

  useEffect(() => {
  try {
    const parsed =
      JSON.parse(json);

    setStats({
      valid: true,
      strings:
        countStrings(
          parsed,
        ),
    });
  } catch {
    setStats({
      valid: false,
      strings: 0,
    });
  }
}, [json]);
  useEffect(() => {
    if (!fingerprint) return;

    async function loadUser() {
      try {
        const response = await api.get(`/users/${fingerprint}`);

        setCredits(response.data.remainingRuns || 10);

        setTier(response.data.tier || "free");

        setEmail(response.data.email || "");

        setEmailVerified(response.data.emailVerified || false);
      } catch (error) {
        console.error(error);
      }
    }

    loadUser();
  }, [fingerprint]);

  const toggleLanguage = (language: string) => {
    const maxLanguages = tier === "premium" ? 3 : 1;

    const exists = selectedLanguages.includes(language);

    if (exists) {
      setSelectedLanguages((prev) => prev.filter((l) => l !== language));

      return;
    }

    if (selectedLanguages.length >= maxLanguages) {
      toast.error(
        tier === "premium"
          ? "Premium supports maximum 3 languages"
          : "Free plan supports only 1 language",
      );

      return;
    }

    setSelectedLanguages((prev) => [...prev, language]);
  };

  const submitTranslation = async () => {
    if (!stats.valid) {
  toast.error(
    'Invalid JSON',
  );

  return;
}

const limit =
  tier === 'premium'
    ? 2500
    : 300;

if (
  stats.strings >
  limit
) {
  toast.error(
    'String limit exceeded',
  );

  return;
}
    try {
      if (selectedLanguages.length === 0) {
        toast.error("Select at least one language");

        return;
      }

      let parsedJson;

      try {
        parsedJson = JSON.parse(json);
      } catch {
        toast.error("Invalid JSON format");

        return;
      }

      setLoading(true);

      setResult(null);

      setProgress(0);

      setLogs(["JSON received", "Preparing translation job"]);

      toast.loading("Submitting translation...", {
        id: "translate",
      });

      const response = await api.post("/translator/submit", {
        fingerprint,
        languages: selectedLanguages,
        json: parsedJson,
      });

      setQueueId(String(response.data.queueId));

      setCredits(response.data.remainingRuns);

      setLogs((prev) => [...prev, "Job queued"]);

      toast.success("Translation started", {
        id: "translate",
      });
    } catch (error: any) {
      if (error.response?.status === 403) {
        setShowUpgrade(true);
      }

      toast.error("Failed to start translation", {
        id: "translate",
      });

      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!queueId) return;

    const timer = setInterval(async () => {
      try {
        const status = await api.get(`/translator/status/${queueId}`);

        const p = Number(status.data.progress || 0);

        setProgress(p);

        if (p > 0) {
          setLogs((prev) => [...prev, `Progress ${p}%`]);
        }

        if (status.data.status === "completed") {
          const resultRes = await api.get(`/translator/result/${queueId}`);

          setResult(resultRes.data.result);
          toast.success("Translation completed 🎉");
          setLogs((prev) => [...prev, "Translation completed"]);

          clearInterval(timer);
        }
      } catch (error) {
        console.error(error);
      }
    }, 2500);

    return () => clearInterval(timer);
  }, [queueId]);

  return (
    <>
      <UpgradeModal
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        fingerprint={fingerprint}
      />

      <RecoveryModal
        open={showRecovery}
        onClose={() => setShowRecovery(false)}
      />

      <main className="min-h-screen p-6 lg:p-10">
        <div className="max-w-7xl mx-auto">
          {/* HERO */}

          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-5xl font-black">JsonLingo</h1>

                {tier === "premium" ? (
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-sm">
                    PREMIUM
                  </span>
                ) : null}
              </div>

              <p className="text-slate-400 text-lg">
                Translate JSON files into multiple languages using AI.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRecovery(true)}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition"
              >
                Restore Account
              </button>
            </div>
          </div>

          {/* STATS */}

          <div className="grid md:grid-cols-4 gap-5 mb-8">
            <div className="glass rounded-3xl p-6">
              <div className="text-slate-400">Credits</div>

              <div className="text-5xl font-bold mt-2">{credits}</div>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="text-slate-400">Tier</div>

              <div
                className={`text-2xl font-bold mt-2 capitalize ${
                  tier === "premium" ? "text-amber-400" : "text-white"
                }`}
              >
                {tier}
              </div>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="text-slate-400">Languages</div>

              <div className="text-3xl font-bold mt-2">
                {selectedLanguages.length}
              </div>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="text-slate-400">Email</div>

              <div className="text-sm mt-2 break-all">
                {email || "Not Linked"}
              </div>

              {emailVerified && (
                <div className="text-green-400 text-xs mt-2">Verified</div>
              )}
            </div>
          </div>

          {/* UPLOAD */}

          <div className="mb-6">
            <JsonUpload
              tier={tier}
              onJsonLoaded={(data) => setJson(data)}
              onUpgrade={() => setShowUpgrade(true)}
            />
          </div>

          {/* EDITORS */}

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass rounded-3xl overflow-hidden">
              <div className="p-5 border-b border-white/10 flex items-center gap-3">
                <FiZap />
                Source JSON
              </div>

              <Editor
                height="600px"
                theme="vs-dark"
                language="json"
                value={json}
                onChange={(value) => setJson(value || "")}
              />
            </div>

            <div className="glass rounded-3xl overflow-hidden">
              <div className="p-5 border-b border-white/10 flex items-center gap-3">
                <FiGlobe />
                Translation Results
              </div>

              <div className="h-[600px] overflow-auto scrollbar p-5">
                <ResultViewer
                  result={result}
                  tier={tier}
                  onUpgrade={() => setShowUpgrade(true)}
                  jobId={queueId}
                />
              </div>
            </div>
          </div>

          {/* LANGUAGES */}

          <div className="glass rounded-3xl p-6 mt-6">
            <h2 className="font-semibold mb-2">Target Languages</h2>
            <div className="text-sm text-slate-400 mb-1">
              {tier === "premium"
                ? "Premium: up to 3 languages per translation"
                : "Free: 1 language per translation"}
            </div>
            <div className="flex flex-wrap gap-3">
              {LANGUAGES.map((language) => (
                <button
                  key={language}
                  onClick={() => toggleLanguage(language)}
                  className={`px-5 py-3 rounded-xl transition-all ${
                    selectedLanguages.includes(language)
                      ? "bg-indigo-600"
                      : "bg-white/5"
                  }`}
                >
                  {language}
                </button>
              ))}
            </div>
          </div>

          {/* PROGRESS */}

          <div className="glass rounded-3xl p-6 mt-6">
            <ProgressBar progress={progress} />
          </div>

          {/* ACTIVITY */}

          <div className="glass rounded-3xl p-6 mt-6">
            <ActivityFeed logs={logs} />
          </div>
<div className="glass rounded-2xl p-5 mt-6">
  <div className="flex flex-wrap gap-6">

    <div>
      <div className="text-slate-400 text-sm">
        JSON Status
      </div>

      <div
        className={
          stats.valid
            ? 'text-green-400'
            : 'text-red-400'
        }
      >
        {stats.valid
          ? 'Valid'
          : 'Invalid'}
      </div>
    </div>

    <div>
      <div className="text-slate-400 text-sm">
        Strings
      </div>

      <div>
        {stats.strings}
      </div>
    </div>

    <div>
      <div className="text-slate-400 text-sm">
        Limit
      </div>

      <div>
        {tier ===
        'premium'
          ? '2500'
          : '300'}
      </div>
    </div>

  </div>
</div>
          {/* CTA */}

          <div className="flex justify-center mt-10">
            
            <button
              onClick={submitTranslation}
              disabled={loading || selectedLanguages.length === 0}
              className="px-12 py-5 cursor-pointer rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 font-bold text-lg hover:scale-105 transition-all disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Translate JSON"}
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
