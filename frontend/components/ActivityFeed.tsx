'use client';

import { useEffect, useRef } from 'react';

import {
  FiUpload,
  FiClock,
  FiLoader,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';

type Props = {
  logs: string[];
};

export default function ActivityFeed({
  logs,
}: Props) {
  const containerRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      containerRef.current
    ) {
      containerRef.current.scrollTop =
        containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getIcon = (
    log: string,
  ) => {
    const value =
      log.toLowerCase();

    if (
      value.includes(
        'upload',
      )
    ) {
      return (
        <FiUpload />
      );
    }

    if (
      value.includes(
        'queued',
      )
    ) {
      return (
        <FiClock />
      );
    }

    if (
      value.includes(
        'progress',
      )
    ) {
      return (
        <FiLoader className="animate-spin" />
      );
    }

    if (
      value.includes(
        'completed',
      )
    ) {
      return (
        <FiCheckCircle />
      );
    }

    return (
      <FiAlertCircle />
    );
  };

  if (
    logs.length === 0
  ) {
    return (
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
          text-center
          py-10
        "
      >
        <div
          className="
            w-16
            h-16
            rounded-2xl
            bg-white/5
            flex
            items-center
            justify-center
            mb-4
          "
        >
          <FiClock
            size={28}
          />
        </div>

        <h3 className="font-medium">
          No Activity Yet
        </h3>

        <p
          className="
            text-sm
            text-slate-400
            mt-2
            max-w-xs
          "
        >
          Submit a translation
          job and live activity
          updates will appear
          here.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="
        max-h-[320px]
        overflow-y-auto
        scrollbar
        pr-2
      "
    >
      <div className="space-y-4">

        {logs.map(
          (
            log,
            index,
          ) => (
            <div
              key={`${log}-${index}`}
              className="
                flex
                gap-4
                items-start
              "
            >
              {/* Timeline */}

              <div className="flex flex-col items-center">

                <div
                  className="
                    w-10
                    h-10
                    rounded-full
                    bg-indigo-500/15
                    border
                    border-indigo-500/20
                    flex
                    items-center
                    justify-center
                    text-indigo-400
                  "
                >
                  {getIcon(
                    log,
                  )}
                </div>

                {index !==
                  logs.length -
                    1 && (
                  <div
                    className="
                      w-px
                      h-8
                      bg-white/10
                    "
                  />
                )}

              </div>

              {/* Content */}

              <div
                className="
                  flex-1
                  pb-2
                "
              >
                <div className="text-sm font-medium">
                  {log}
                </div>

                <div
                  className="
                    text-xs
                    text-slate-500
                    mt-1
                  "
                >
                  {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>
          ),
        )}

      </div>
    </div>
  );
}