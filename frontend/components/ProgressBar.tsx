'use client';

import { motion } from 'framer-motion';
import {
  FiLoader,
  FiCheckCircle,
} from 'react-icons/fi';

type Props = {
  progress: number;
};

export default function ProgressBar({
  progress,
}: Props) {
  const isComplete =
    progress >= 100;

  return (
    <div className="space-y-4">

      {/* Status */}

      <div className="flex justify-between items-center">

        <div className="flex items-center gap-2">

          {isComplete ? (
            <FiCheckCircle
              className="
                text-green-400
                text-xl
              "
            />
          ) : (
            <FiLoader
              className="
                animate-spin
                text-indigo-400
                text-xl
              "
            />
          )}

          <span className="font-medium">

            {isComplete
              ? 'Translation Completed'
              : 'Processing Translation'}

          </span>

        </div>

        <span
          className="
            text-sm
            text-slate-400
          "
        >
          {progress}%
        </span>

      </div>

      {/* Bar */}

      <div
        className="
          relative
          h-4
          rounded-full
          overflow-hidden
          bg-white/5
          border
          border-white/10
        "
      >

        <motion.div
          initial={{
            width: 0,
          }}
          animate={{
            width: `${progress}%`,
          }}
          transition={{
            duration: 0.7,
          }}
          className="
            absolute
            left-0
            top-0
            h-full
            rounded-full
            bg-gradient-to-r
            from-indigo-500
            via-violet-500
            to-fuchsia-500
          "
        />

        {progress > 0 &&
          progress < 100 && (
            <motion.div
              animate={{
                x: [
                  '-100%',
                  '300%',
                ],
              }}
              transition={{
                repeat:
                  Infinity,
                duration:
                  1.8,
                ease:
                  'linear',
              }}
              className="
                absolute
                top-0
                left-0
                h-full
                w-20
                bg-white/20
                blur-md
              "
            />
          )}

      </div>

      {/* Step Text */}

      <div
        className="
          flex
          justify-between
          text-xs
          text-slate-500
        "
      >
        <span>
          Upload
        </span>

        <span>
          Queue
        </span>

        <span>
          Translate
        </span>

        <span>
          Complete
        </span>
      </div>

      {/* Completion Card */}

      {isComplete && (
        <motion.div
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="
            rounded-xl
            border
            border-green-500/20
            bg-green-500/10
            p-4
          "
        >
          <div className="font-medium text-green-400">
            Translation Finished
          </div>

          <div
            className="
              text-sm
              text-slate-300
              mt-1
            "
          >
            Your translated JSON
            files are ready.
          </div>
        </motion.div>
      )}

    </div>
  );
}