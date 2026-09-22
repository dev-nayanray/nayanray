import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { loadStripe, type Stripe as StripeNS } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import {
  FaCheck, FaLock, FaCreditCard, FaArrowRight, FaArrowLeft, FaShieldAlt,
  FaDownload, FaSync, FaExclamationCircle, FaFlask,
} from "react-icons/fa";
import { useSeo } from "../hooks/useSeo";
import { resolveCheckoutItem, STRIPE_TEST_CARDS } from "../data/checkout";
import { createPaymentIntent, confirmPayment } from "../services/api";

/* ------------------------------------------------------------------ */
/*  Checkout — real Stripe payment flow with a demo fallback           */
/*                                                                    */
/*  Real mode (VITE_STRIPE_PUBLISHABLE_KEY set):                       */
/*    details → POST /payment/create-payment-intent (server-priced)   */
/*    → Stripe Elements card form → confirmPayment                    */
/*    → POST /payment/confirm (verified server-side) → license key    */
/*                                                                    */
/*  Demo mode (no key configured): card inputs are visual only and a  */
/*  sample license key is generated locally, so the page still demos  */
/*  end-to-end before the store owner plugs in real keys.             */
/* ------------------------------------------------------------------ */

const stripePk = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const isTestMode = Boolean(stripePk && stripePk.startsWith("pk_test"));

/* Premium dark appearance for Stripe Elements */
const stripeAppearance = {
  theme: "night" as const,
  labels: "floating" as const,
  variables: {
    colorPrimary: "#7c5cff",
    colorBackground: "rgba(255,255,255,0.05)",
    colorText: "#ffffff",
    colorTextSecondary: "rgba(255,255,255,0.6)",
    colorDanger: "#fb7185",
    fontFamily: "Inter, system-ui, sans-serif",
    borderRadius: "12px",
    spacingUnit: "3px",
  },
  rules: {
    ".Input": { border: "1px solid rgba(255,255,255,0.1)", boxShadow: "none" },
    ".Input:focus": { border: "1px solid #7c5cff", boxShadow: "0 0 0 2px rgba(124,92,255,0.25)" },
  },
};

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const item = useMemo(() => resolveCheckoutItem(searchParams), [searchParams]);

  const [step, setStep] = useState<"details" | "payment" | "success">("details");
  const [formData, setFormData] = useState({ email: "", name: "", country: "" });
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [licenseKey, setLicenseKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Only load the Stripe SDK when a publishable key exists
  const stripePromise = useMemo<Promise<StripeNS | null> | null>(() => {
    return stripePk ? loadStripe(stripePk) : null;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useSeo({
    title: "Checkout — Secure Payment | Nayan Ray",
    description: "Secure checkout with instant license key delivery. Stripe-encrypted payments for plugins, themes, and scripts.",
    canonical: "/checkout",
    noindex: true,
  });

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (stripePk && stripePromise) {
        // Real Stripe flow — server creates the PaymentIntent with the
        // authoritative amount; we only pass the catalog key.
        const res = await createPaymentIntent({
          item: item.key,
          email: formData.email,
          name: formData.name,
        });
        setClientSecret(res.clientSecret);
        setPaymentIntentId(res.paymentIntentId);
      }
      setStep("payment");
    } catch (err) {
      setError(
        err && typeof err === "object" && "response" in err
          ? ((err as any).response?.data?.error ?? "Could not start checkout. Try again.")
          : "Could not start checkout. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPayment = () => {
    setSubmitting(true);
    // Demo mode — generate a sample key locally so the success screen
    // can be previewed before real Stripe keys are configured.
    const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    setTimeout(() => {
      setLicenseKey(`WTM-${seg()}-${seg()}-${seg()}-${seg()}`);
      setStep("success");
      setSubmitting(false);
    }, 1200);
  };

  return (
    <main className="pt-20 min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm text-surface-900/50 dark:text-white/40 hover:text-brand-600 dark:hover:text-brand-300 transition-colors mb-8"
        >
          <FaArrowLeft className="w-3 h-3" />
          Back to products
        </Link>

        {step === "success" ? (
          /* ------------------------- Success ------------------------- */
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto">
            <div className="bg-surface-0 dark:bg-surface-900/60 rounded-2xl p-8 md:p-12 border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] text-center">
              <div className="inline-flex p-4 rounded-2xl bg-emerald-500/10 mb-6">
                <FaCheck className="w-8 h-8 text-emerald-500" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-surface-900 dark:text-white mb-3">
                Payment successful!
              </h1>
              <p className="text-surface-900/60 dark:text-white/50 mb-8">
                Your <strong className="text-surface-900 dark:text-white">{item.name}</strong> license has been
                activated{!stripePk && " (demo mode)"}. A confirmation email with your license key has been
                sent to <strong className="text-surface-900 dark:text-white">{formData.email}</strong>.
              </p>

              <div className="bg-surface-50 dark:bg-white/5 rounded-xl p-5 border border-surface-100 dark:border-white/10 mb-8">
                <p className="text-xs uppercase tracking-wider text-surface-900/40 dark:text-white/40 mb-2">Your License Key</p>
                <code className="text-lg font-mono font-bold text-brand-600 dark:text-brand-300 select-all">{licenseKey}</code>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-0.5 transition-all"
                >
                  <FaSync className="w-4 h-4" />
                  Manage License
                </Link>
                <Link
                  to="/markhubs-store-manager-for-telegram/docs#setup"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-surface-0 dark:bg-surface-900 text-surface-900 dark:text-white font-semibold rounded-xl border border-surface-100 dark:border-white/10 hover:border-brand-500/40 transition-all"
                >
                  <FaDownload className="w-4 h-4" />
                  Setup Guide
                </Link>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-8">
            {/* ------------------------- Form column ------------------------- */}
            <div className="lg:col-span-3">
              <div className="bg-surface-0 dark:bg-surface-900/60 rounded-2xl p-6 md:p-8 border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)]">
                {/* Steps indicator */}
                <div className="flex items-center gap-3 mb-8">
                  <div className={`flex items-center gap-2 ${step === "details" ? "text-brand-600 dark:text-brand-300" : "text-emerald-500"}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === "details" ? "bg-brand-500 text-white" : "bg-emerald-500 text-white"}`}>
                      {step === "details" ? "1" : <FaCheck className="w-3 h-3" />}
                    </div>
                    <span className="text-sm font-medium">Account</span>
                  </div>
                  <div className="flex-1 h-px bg-surface-100 dark:bg-white/10" />
                  <div className={`flex items-center gap-2 ${step === "payment" ? "text-brand-600 dark:text-brand-300" : "text-surface-900/30 dark:text-white/30"}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === "payment" ? "bg-brand-500 text-white" : "bg-surface-100 dark:bg-white/10"}`}>
                      2
                    </div>
                    <span className="text-sm font-medium">Payment</span>
                  </div>
                </div>

                {/* Error banner */}
                {error && (
                  <div className="mb-5 flex items-start gap-2.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-600 dark:text-rose-400">
                    <FaExclamationCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                {step === "details" ? (
                  /* ------------------ Step 1: details ------------------ */
                  <form onSubmit={handleDetailsSubmit} className="space-y-5">
                    <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-4">Account details</h2>

                    <div>
                      <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">Full name *</label>
                      <input
                        type="text" required value={formData.name} minLength={2}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                        placeholder="John Smith"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">Email address *</label>
                      <input
                        type="email" required value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                        placeholder="you@example.com"
                      />
                      <p className="text-xs text-surface-900/40 dark:text-white/30 mt-1">License key and receipt will be sent to this email.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">Country *</label>
                      <input
                        type="text" required value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                        placeholder="United States"
                      />
                    </div>

                    <button
                      type="submit" disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                      {submitting ? "Starting checkout…" : "Continue to Payment"}
                      {!submitting && <FaArrowRight className="w-4 h-4" />}
                    </button>
                  </form>
                ) : stripePk && clientSecret && stripePromise ? (
                  /* ---------- Step 2: REAL Stripe Elements ---------- */
                  <Elements stripe={stripePromise} options={{ clientSecret, appearance: stripeAppearance }}>
                    <StripePaymentForm
                      itemLabel={item.name}
                      amount={item.price}
                      paymentIntentId={paymentIntentId}
                      onBack={() => { setStep("details"); setClientSecret(null); }}
                      onPaid={async (intentId) => {
                        const res = await confirmPayment(intentId);
                        setLicenseKey(res.licenseKey);
                        setStep("success");
                      }}
                    />
                  </Elements>
                ) : (
                  /* ---------- Step 2: demo card form ---------- */
                  <>
                    <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-4">Payment details</h2>

                    <div className="flex gap-2 mb-5">
                      <button type="button" className="flex-1 py-2.5 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300 text-sm font-medium border border-brand-500/30">
                        <FaCreditCard className="w-4 h-4 inline mr-2" />
                        Credit Card
                      </button>
                      <button type="button" disabled className="flex-1 py-2.5 rounded-xl bg-surface-50 dark:bg-white/5 text-surface-900/40 dark:text-white/40 text-sm font-medium border border-surface-100 dark:border-white/10">
                        PayPal
                      </button>
                    </div>

                    <div className="mb-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">Demo mode</p>
                      <p className="text-xs text-surface-900/60 dark:text-white/50 leading-relaxed">
                        Real Stripe payments aren't configured yet. Set{" "}
                        <code className="text-brand-600 dark:text-brand-300">VITE_STRIPE_PUBLISHABLE_KEY</code> (frontend) and{" "}
                        <code className="text-brand-600 dark:text-brand-300">STRIPE_SECRET_KEY</code> (backend) to enable live card processing.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">Card number</label>
                        <input
                          type="text" placeholder="4242 4242 4242 4242"
                          className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">Expiry</label>
                          <input
                            type="text" placeholder="MM / YY"
                            className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-surface-900/70 dark:text-white/60 mb-1.5">CVC</label>
                          <input
                            type="text" placeholder="123"
                            className="w-full px-4 py-2.5 rounded-xl border border-surface-100 dark:border-white/10 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep("details")}
                          className="px-5 py-3 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white font-medium rounded-xl border border-surface-100 dark:border-white/10 hover:border-brand-500/40 transition-all"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleDemoPayment}
                          disabled={submitting}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-0.5 transition-all disabled:opacity-60"
                        >
                          <FaLock className="w-4 h-4" />
                          {submitting ? "Processing…" : `Pay $${item.price}`}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* --------------------- Order summary --------------------- */}
            <div className="lg:col-span-2">
              <div className="bg-surface-0 dark:bg-surface-900/60 rounded-2xl p-6 border border-surface-100 dark:border-white/10 shadow-[var(--shadow-card)] sticky top-24">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-surface-900/40 dark:text-white/40 mb-4">Order Summary</h3>

                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-surface-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-surface-900/50 dark:text-white/40">
                        {item.detail}
                      </div>
                    </div>
                    <div className="font-bold text-surface-900 dark:text-white">${item.price}</div>
                  </div>
                </div>

                <div className="border-t border-surface-100 dark:border-white/10 pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-surface-900/60 dark:text-white/50">Subtotal</span>
                    <span className="text-surface-900 dark:text-white">${item.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-surface-900/60 dark:text-white/50">Tax</span>
                    <span className="text-surface-900 dark:text-white">Calculated at payment</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-surface-100 dark:border-white/10">
                    <span className="font-bold text-surface-900 dark:text-white">Total</span>
                    <span className="font-bold text-lg text-brand-600 dark:text-brand-300">${item.price}</span>
                  </div>
                </div>

                {/* Test-mode helper — only in Stripe test mode */}
                {isTestMode && (
                  <div className="mt-6 p-4 rounded-xl bg-brand-500/10 border border-brand-500/20">
                    <p className="text-xs font-semibold text-brand-600 dark:text-brand-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <FaFlask className="w-3 h-3" />
                      Stripe Test Mode
                    </p>
                    <ul className="space-y-1.5">
                      {STRIPE_TEST_CARDS.map((c) => (
                        <li key={c.number} className="flex items-center justify-between gap-2 text-xs">
                          <code className="font-mono text-surface-900/70 dark:text-white/60">{c.number}</code>
                          <span className="text-surface-900/40 dark:text-white/40">{c.label}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-surface-900/40 dark:text-white/30 mt-2">Any future expiry date · any CVC</p>
                  </div>
                )}

                <div className="mt-6 space-y-2.5">
                  {[
                    "Instant license key delivery",
                    "14-day money-back guarantee",
                    item.kind === "product" ? "1 year of updates & support" : "Priority email support",
                    item.kind === "product" ? "Lifetime use" : "Free updates while active",
                  ].map((line) => (
                    <div key={line} className="flex items-center gap-2 text-xs text-surface-900/50 dark:text-white/40">
                      <FaCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2 text-xs text-surface-900/40 dark:text-white/30">
                  <FaShieldAlt className="w-3 h-3" />
                  {stripePk ? "Payments secured by Stripe · PCI-DSS Level 1" : "Secure payment · SSL encrypted"}
                </div>

                <p className="mt-3 text-[11px] text-surface-900/30 dark:text-white/25 leading-relaxed">
                  By completing this purchase you agree to the{" "}
                  <Link to="/terms" className="underline hover:text-brand-500">Terms of Service</Link> and{" "}
                  <Link to="/privacy" className="underline hover:text-brand-500">Privacy Policy</Link>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  StripePaymentForm — lives inside <Elements>, handles confirmation  */
/*  and surfaces card errors from Stripe (declines, 3DS, etc.).        */
/* ------------------------------------------------------------------ */
function StripePaymentForm({
  itemLabel, amount, paymentIntentId, onBack, onPaid,
}: {
  itemLabel: string;
  amount: number;
  paymentIntentId: string | null;
  onBack: () => void;
  onPaid: (intentId: string) => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: { return_url: window.location.href },
    });

    if (confirmError) {
      setError(confirmError.message || "Payment failed. Please try again.");
      setProcessing(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      try {
        await onPaid(paymentIntent.id);
      } catch (err) {
        setError("Payment succeeded but license delivery failed — contact support with your receipt.");
        setProcessing(false);
        return;
      }
      setProcessing(false);
    } else if (paymentIntentId) {
      // Some flows (3DS) resolve the intent asynchronously — confirm
      // server-side using the id we created the intent with.
      try {
        await onPaid(paymentIntentId);
      } catch {
        setError("Payment is still processing. Refresh your account page in a moment.");
      }
      setProcessing(false);
    } else {
      setError("Payment not completed. Please try again.");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-4">Payment details</h2>

      <div className="p-4 -m-2 rounded-xl">
        <PaymentElement />
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-600 dark:text-rose-400">
          <FaExclamationCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-surface-900/40 dark:text-white/30">
        <FaLock className="w-3 h-3" />
        Card details are sent directly to Stripe over TLS — they never touch this server.
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-3 bg-surface-50 dark:bg-white/5 text-surface-900 dark:text-white font-medium rounded-xl border border-surface-100 dark:border-white/10 hover:border-brand-500/40 transition-all"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={processing || !stripe || !elements}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold rounded-xl shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-premium)] hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
        >
          <FaLock className="w-4 h-4" />
          {processing ? "Processing…" : `Pay $${amount} — ${itemLabel.split("—")[0].trim()}`}
        </button>
      </div>
    </form>
  );
}
