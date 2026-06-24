'use client';

import {
  Suspense,
  useEffect,
  useState,
} from 'react';

import {
  useSearchParams,
} from 'next/navigation';

import { api } from '../../services/api';

import {
  FiCheckCircle,
  FiXCircle,
  FiLoader,
} from 'react-icons/fi';

type Status =
  | 'loading'
  | 'success'
  | 'error';

function RecoverContent() {
  const params =
    useSearchParams();

  const [status, setStatus] =
    useState<Status>(
      'loading',
    );

  const [message, setMessage] =
    useState(
      'Verifying your account...',
    );

  useEffect(() => {
    const token =
      params.get(
        'token',
      );

    if (!token) {
      setStatus(
        'error',
      );

      setMessage(
        'Invalid recovery link.',
      );

      return;
    }

    async function verify() {
      try {
        const fingerprint =
          localStorage.getItem(
            'fingerprint',
          );

        await api.get(
          `/auth/verify?token=${token}&fingerprint=${fingerprint}`,
        );

        setStatus(
          'success',
        );

        setMessage(
          'Account restored successfully. Redirecting...',
        );

        setTimeout(() => {
          window.location.href =
            '/';
        }, 2500);
      } catch {
        setStatus(
          'error',
        );

        setMessage(
          'Recovery link is invalid or expired.',
        );
      }
    }

    verify();
  }, [params]);

  return (
    <main
      className="
        min-h-screen
        flex
        items-center
        justify-center
        px-6
      "
    >
      <div
        className="
          glass
          rounded-3xl
          p-10
          max-w-md
          w-full
          text-center
        "
      >
        <div
          className="
            w-24
            h-24
            mx-auto
            rounded-3xl
            bg-white/5
            flex
            items-center
            justify-center
            mb-6
          "
        >
          {status ===
            'loading' && (
            <FiLoader
              size={42}
              className="
                animate-spin
                text-indigo-400
              "
            />
          )}

          {status ===
            'success' && (
            <FiCheckCircle
              size={42}
              className="
                text-green-400
              "
            />
          )}

          {status ===
            'error' && (
            <FiXCircle
              size={42}
              className="
                text-red-400
              "
            />
          )}
        </div>

        <h1
          className="
            text-3xl
            font-bold
            mb-3
          "
        >
          {status ===
            'loading' &&
            'Restoring Account'}

          {status ===
            'success' &&
            'Account Restored'}

          {status ===
            'error' &&
            'Recovery Failed'}
        </h1>

        <p
          className="
            text-slate-400
            leading-relaxed
          "
        >
          {message}
        </p>

        {status ===
          'loading' && (
          <div
            className="
              mt-8
              h-2
              bg-white/5
              rounded-full
              overflow-hidden
            "
          >
            <div
              className="
                h-full
                w-full
                animate-pulse
                bg-gradient-to-r
                from-indigo-500
                via-violet-500
                to-fuchsia-500
              "
            />
          </div>
        )}

        {status ===
          'error' && (
          <button
            onClick={() =>
              (window.location.href =
                '/')
            }
            className="
              mt-8
              px-6
              py-3
              rounded-xl
              bg-gradient-to-r
              from-indigo-600
              to-violet-600
              font-medium
              hover:scale-105
              transition
            "
          >
            Back Home
          </button>
        )}
      </div>
    </main>
  );
}

export default function RecoverPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <div className="glass p-10 rounded-2xl">
            Loading...
          </div>
        </main>
      }
    >
      <RecoverContent />
    </Suspense>
  );
}