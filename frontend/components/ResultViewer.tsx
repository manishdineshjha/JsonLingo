'use client';

import { useState } from 'react';

import {
  FiCopy,
  FiDownload,
  FiArchive,
} from 'react-icons/fi';

import toast from 'react-hot-toast';

import { api } from '../services/api';

type Props = {
  result: any;
  tier: string;
  jobId: string;
  onUpgrade: () => void;
};

export default function ResultViewer({
  result,
  tier,
  jobId,
  onUpgrade,
}: Props) {
  const [
    activeLanguage,
    setActiveLanguage,
  ] = useState('');

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <div className="text-lg font-semibold">
          No Translation Yet
        </div>

        <div className="text-sm mt-2">
          Submit a translation job to see results here.
        </div>
      </div>
    );
  }

  const languages =
    Object.keys(result);

  const selected =
    activeLanguage ||
    languages[0];

  const json =
    JSON.stringify(
      result[selected],
      null,
      2,
    );

  const copyJson =
    async () => {
      try {
        await navigator.clipboard.writeText(
          json,
        );

        toast.success(
          `${selected} copied`,
        );
      } catch {
        toast.error(
          'Copy failed',
        );
      }
    };

  const downloadLanguage =
    async () => {
      try {
        if (
          tier !==
          'premium'
        ) {
          onUpgrade();
          return;
        }

        const response =
          await api.get(
            `/translator/download/${jobId}/${selected}`,
            {
              responseType:
                'blob',
            },
          );

        const url =
          window.URL.createObjectURL(
            new Blob([
              response.data,
            ]),
          );

        const link =
          document.createElement(
            'a',
          );

        link.href = url;

        link.download =
          `${selected.toLowerCase()}.json`;

        document.body.appendChild(
          link,
        );

        link.click();

        link.remove();

        toast.success(
          `${selected} downloaded`,
        );
      } catch {
        toast.error(
          'Download failed',
        );
      }
    };

  const downloadZip =
    async () => {
      try {
        if (
          tier !==
          'premium'
        ) {
          onUpgrade();
          return;
        }

        const response =
          await api.get(
            `/translator/download-all/${jobId}`,
            {
              responseType:
                'blob',
            },
          );

        const url =
          window.URL.createObjectURL(
            new Blob([
              response.data,
            ]),
          );

        const link =
          document.createElement(
            'a',
          );

        link.href = url;

        link.download =
          'translations.zip';

        document.body.appendChild(
          link,
        );

        link.click();

        link.remove();

        toast.success(
          'ZIP downloaded',
        );
      } catch {
        toast.error(
          'ZIP download failed',
        );
      }
    };

  return (
    <div className="h-full flex flex-col">

      {/* Tabs */}

      <div className="flex flex-wrap gap-2 mb-4">

        {languages.map(
          language => (
            <button
              key={language}
              onClick={() =>
                setActiveLanguage(
                  language,
                )
              }
              className={`
                px-4
                py-2
                rounded-xl
                transition-all
                duration-300
                ${
                  selected ===
                  language
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-white/5 hover:bg-white/10'
                }
              `}
            >
              {language}
            </button>
          ),
        )}

      </div>

      {/* Actions */}

      <div className="flex flex-wrap gap-3 mb-4">

        <button
          onClick={copyJson}
          className="
            px-4
            py-2
            rounded-xl
            bg-white/10
            hover:bg-white/20
            transition
            flex
            items-center
            gap-2
          "
        >
          <FiCopy />
          Copy
        </button>

        <button
          onClick={
            downloadLanguage
          }
          className="
            px-4
            py-2
            rounded-xl
            bg-indigo-600
            hover:bg-indigo-500
            transition
            flex
            items-center
            gap-2
          "
        >
          <FiDownload />
          Download JSON
        </button>

        <button
          onClick={downloadZip}
          className="
            px-4
            py-2
            rounded-xl
            bg-violet-600
            hover:bg-violet-500
            transition
            flex
            items-center
            gap-2
          "
        >
          <FiArchive />
          Download ZIP
        </button>

      </div>

      {/* JSON */}

      <pre
        className="
          flex-1
          overflow-auto
          scrollbar
          rounded-2xl
          bg-black/30
          p-4
          text-green-400
          text-sm
          border
          border-white/5
        "
      >
        {json}
      </pre>

    </div>
  );
}