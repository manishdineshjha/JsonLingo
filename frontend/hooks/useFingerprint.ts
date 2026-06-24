'use client';

import {
  useEffect,
  useState,
} from 'react';

export function useFingerprint() {
  const [
    fingerprint,
    setFingerprint,
  ] = useState('');

  useEffect(() => {
    async function build() {
      const existing =
        localStorage.getItem(
          'translator-fingerprint',
        );

      if (existing) {
        setFingerprint(
          existing,
        );

        return;
      }

      const canvas =
        document.createElement(
          'canvas',
        );

      const ctx =
        canvas.getContext('2d');

      ctx?.fillText(
        'AI JSON Translator',
        10,
        20,
      );

      const canvasData =
        canvas.toDataURL();

      const raw =
        [
          navigator.userAgent,
          screen.width,
          screen.height,
          canvasData,
          Intl.DateTimeFormat()
            .resolvedOptions()
            .timeZone,
        ].join('|');

      const hashBuffer =
        await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(
            raw,
          ),
        );

      const hash =
        Array.from(
          new Uint8Array(
            hashBuffer,
          ),
        )
          .map(b =>
            b
              .toString(16)
              .padStart(
                2,
                '0',
              ),
          )
          .join('');

      localStorage.setItem(
        'fingerprint',
        hash,
      );

      setFingerprint(hash);
    }

    build();
  }, []);

  return fingerprint;
}