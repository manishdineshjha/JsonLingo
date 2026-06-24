'use client';

import {
  FiUploadCloud,
  FiLock,
  FiFileText,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useRef } from 'react';

type Props = {
  tier: string;
  onJsonLoaded: (
    json: string,
  ) => void;

  onUpgrade: () => void;
};

export default function JsonUpload({
  tier,
  onJsonLoaded,
  onUpgrade,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(
      null,
    );

  const processFile =
    (
      file: File,
    ) => {
      const reader =
        new FileReader();

      reader.onload =
        event => {
          try {
            const content =
              String(
                event.target
                  ?.result,
              );

            JSON.parse(
              content,
            );

            onJsonLoaded(
              content,
            );
          } catch {
            toast.error(
  'Invalid JSON file',
);
          }
        };

      reader.readAsText(
        file,
      );
    };

  const handleFileSelect =
    (
      event: React.ChangeEvent<HTMLInputElement>,
    ) => {
      const file =
        event.target
          .files?.[0];

      if (!file)
        return;

      processFile(
        file,
      );
    };

  const handleDrop =
    (
      event: React.DragEvent<HTMLDivElement>,
    ) => {
      event.preventDefault();

      if (
        tier !==
        'premium'
      ) {
        onUpgrade();
        return;
      }

      const file =
        event.dataTransfer
          .files?.[0];

      if (!file)
        return;

      processFile(
        file,
      );
    };

  const openPicker =
    () => {
      if (
        tier !==
        'premium'
      ) {
        onUpgrade();
        return;
      }

      inputRef.current?.click();
    };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={
          handleFileSelect
        }
      />

      <div
        onDragOver={e =>
          e.preventDefault()
        }
        onDrop={
          handleDrop
        }
        className="
          glass
          rounded-3xl
          p-6
          border-2
          border-dashed
          border-white/10
          hover:border-indigo-500/40
          transition
        "
      >
        <div className="flex flex-col items-center text-center">

          <div
            className="
              w-20
              h-20
              rounded-3xl
              bg-indigo-500/10
              flex
              items-center
              justify-center
              mb-4
            "
          >
            {tier ===
            'premium' ? (
              <FiUploadCloud
                size={34}
              />
            ) : (
              <FiLock
                size={34}
              />
            )}
          </div>

          <h3 className="text-xl font-semibold mb-2">
            Upload JSON File
          </h3>

          <p className="text-slate-400 max-w-md mb-6">
            Drag & drop a JSON
            file or browse from
            your computer.
          </p>

          {tier ===
          'premium' ? (
            <button
              onClick={
                openPicker
              }
              className="
                px-6
                py-3
                rounded-xl
                bg-gradient-to-r
                from-indigo-600
                to-violet-600
                hover:scale-105
                transition
                flex
                items-center
                gap-2
              "
            >
              <FiFileText />

              Choose JSON File
            </button>
          ) : (
            <button
              onClick={
                onUpgrade
              }
              className="
                px-6
                py-3
                rounded-xl
                bg-amber-500/20
                border
                border-amber-500/30
                hover:bg-amber-500/30
                transition
                flex
                items-center
                gap-2
              "
            >
              <FiLock />

              Premium Required
            </button>
          )}

          {tier !==
            'premium' && (
            <div
              className="
                mt-4
                text-xs
                text-slate-500
              "
            >
              File upload is
              available for
              Premium users
              only.
            </div>
          )}

        </div>
      </div>
    </>
  );
}