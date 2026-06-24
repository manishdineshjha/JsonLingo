'use client';

type Props = {
  open: boolean;
  onClose: () => void;
  fingerprint: string;
};

export default function UpgradeModal({
  open,
  onClose,
  fingerprint,
}: Props) {
  if (!open) return null;

  const contactUpgrade = () => {
    const subject =
      encodeURIComponent(
        'AI JSON Translator Premium Upgrade',
      );

    const body =
      encodeURIComponent(`
Hello Manish,

I would like to upgrade to Premium.

Email:

Fingerprint:
${fingerprint}

Plan:
₹299 Premium

Thanks
`);

    window.location.href =
      `mailto:manishjha09876@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div
      className="
      fixed
      inset-0
      bg-black/70
      backdrop-blur-md
      flex
      items-center
      justify-center
      z-50
    "
    >
      <div className="glass rounded-3xl p-8 max-w-lg w-full">

        <h2 className="text-3xl font-bold mb-3">
          Premium Plan
        </h2>

        <p className="text-slate-400 mb-6">
          You've used all free credits.
          Upgrade anytime and restore
          your account from any device.
        </p>

        <div className="bg-white/5 rounded-2xl p-5 mb-6">

          <div className="text-5xl font-bold">
            ₹299
          </div>

          <div className="text-slate-400 mt-2">
            One-time activation
          </div>

        </div>

        <ul className="space-y-3 mb-8">

          <li>
            ✅ 100 Translation Runs
          </li>

          <li>
            ✅ Up to 2MB JSON Files
          </li>

          <li>
            ✅ 2500+ String Nodes
          </li>

          <li>
            ✅ Multi-language Export
          </li>

          <li>
            ✅ Email-Based Recovery
          </li>

          <li>
            ✅ Priority Processing
          </li>

        </ul>

        <button
          onClick={contactUpgrade}
          className="
            w-full
            py-3
            rounded-xl
            bg-gradient-to-r
            from-indigo-600
            to-violet-600
            font-semibold
          "
        >
          Contact For Premium
        </button>

        <button
          onClick={onClose}
          className="
            mt-3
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