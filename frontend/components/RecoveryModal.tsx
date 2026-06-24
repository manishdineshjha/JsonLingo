'use client';

import { useState } from 'react';
import { api } from '../services/api';
import toast from 'react-hot-toast';
type Props = {
  open: boolean;
  onClose: () => void;
};

export default function RecoveryModal({
  open,
  onClose,
}: Props) {
  const [email, setEmail] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  if (!open) return null;

  async function restoreAccount() {
  if (!email.trim()) {
    toast.error(
      'Please enter your email address',
    );
    return;
  }

  try {
    setLoading(true);

    const response =
      await api.post(
        '/auth/request-link',
        {
          email,
        },
      );

    toast.success(
      response.data.message ||
        'Recovery email sent',
    );
  } catch (
    error: any
  ) {
    toast.error(
      error?.response?.data
        ?.message ||
        'Something went wrong',
    );
  } finally {
    setLoading(false);
  }
}

 async function premiumInterest() {
  if (!email.trim()) {
    toast.error(
      'Please enter your email address',
    );
    return;
  }

  try {
    setLoading(true);

    const response =
      await api.post(
        '/auth/premium-interest',
        {
          email,
        },
      );

    toast.success(
      response.data.message ||
        'Interest submitted successfully',
    );

    setEmail('');
  } catch (
    error: any
  ) {
    toast.error(
      error?.response?.data
        ?.message ||
        'Something went wrong',
    );
  } finally {
    setLoading(false);
  }
}

  return (
    <div
      className="
        fixed
        inset-0
        bg-black/70
        backdrop-blur-md
        flex
        justify-center
        items-center
        z-50
      "
    >
      <div
        className="
          glass
          w-[500px]
          p-8
          rounded-3xl
        "
      >
        <h2 className="text-3xl font-bold mb-2">
          Restore Account
        </h2>

        <p className="text-slate-400 mb-6">
          Enter your email address to
          restore Premium access or
          request Premium information.
        </p>

        <input
          value={email}
          onChange={e =>
            setEmail(
              e.target.value,
            )
          }
          placeholder="Enter Email"
          className="
            w-full
            p-3
            rounded-xl
            bg-slate-900
            border
            border-white/10
            mb-5
          "
        />

        <button
          onClick={
            restoreAccount
          }
          disabled={
            loading ||
            !email
          }
          className="
            w-full
            py-3
            rounded-xl
            bg-violet-600
            font-semibold
          "
        >
          {loading
            ? 'Sending...'
            : 'Send Magic Link'}
        </button>

        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-slate-400 text-sm mb-3">
            Interested in Premium?
          </p>

          <button
            onClick={
              premiumInterest
            }
            disabled={
              loading 
            }
            className="
              w-full
              py-3
              rounded-xl
              bg-white/10
              hover:bg-white/20
              transition
            "
          >
            Notify Me About Premium
          </button>
        </div>

        

        <button
          onClick={onClose}
          className="
            mt-5
            w-full
            py-3
            rounded-xl
            bg-white/10
          "
        >
          Close
        </button>
      </div>
    </div>
  );
}