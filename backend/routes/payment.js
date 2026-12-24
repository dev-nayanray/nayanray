import express from "express";
import Joi from "joi";
import Stripe from "stripe";
import License from "../models/License.js";
import { sequelize } from "../models/index.js";
import {
  generateLicenseKey,
  getMaxActivations,
  getExpiryDate,
} from "../lib/licenseUtils.js";

/* ------------------------------------------------------------------ */
/*  Payment API — Stripe test-mode-first checkout                      */
/*                                                                    */
/*  Flow:                                                              */
/*  1. GET  /api/payment/config                                       */
/*     Frontend checks whether real Stripe payments are configured.   */
/*                                                                    */
/*  2. POST /api/payment/create-payment-intent { item, email, name }  */
/*     Amount is resolved SERVER-SIDE from the catalog below — the    */
/*     client can never choose what it pays. Returns a clientSecret   */
/*     for Stripe Elements.                                           */
/*                                                                    */
/*  3. POST /api/payment/confirm { payment_intent_id }                */
/*     After the frontend confirms the payment, this retrieves the    */
/*     PaymentIntent from Stripe (status verified at Stripe, not     */
/*     trusted from the client), creates the License record, and      */
/*     returns the license key. Idempotent on the intent id.          */
/*                                                                    */
/*  4. POST /api/payment/webhook — separate raw-body router exported  */
/*     as webhookRouter and mounted in index.js BEFORE express.json,  */
/*     because Stripe signature verification needs the raw body.      */
/*                                                                    */
/*  TEST MODE: set STRIPE_SECRET_KEY to an sk_test_... key and use    */
/*  card 4242 4242 4242 4242 with any future expiry/CVC — no real     */
/*  charge is made.                                                   */
/* ------------------------------------------------------------------ */

const router = express.Router();
export const webhookRouter = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: "2024-06-20",
});

const stripeEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY);

/* ------------------------------------------------------------------ */
/*  Server-side price catalog (USD cents). Keep display prices in     */
/*  src/data/checkout.ts in sync with this table.                     */
/* ------------------------------------------------------------------ */
const CATALOG = {
  // WooTelegram Manager Premium subscription plans
  "plan:personal:monthly": { label: "WooTelegram Premium — Personal (Monthly)", amount: 1900, plan: "personal", cycle: "monthly", activations: 1 },
  "plan:personal:yearly": { label: "WooTelegram Premium — Personal (Yearly)", amount: 19000, plan: "personal", cycle: "yearly", activations: 1 },
  "plan:business:monthly": { label: "WooTelegram Premium — Business (Monthly)", amount: 4900, plan: "business", cycle: "monthly", activations: 3 },
  "plan:business:yearly": { label: "WooTelegram Premium — Business (Yearly)", amount: 49000, plan: "business", cycle: "yearly", activations: 3 },
  "plan:agency:monthly": { label: "WooTelegram Premium — Agency (Monthly)", amount: 9900, plan: "agency", cycle: "monthly", activations: 10 },
  "plan:agency:yearly": { label: "WooTelegram Premium — Agency (Yearly)", amount: 99000, plan: "agency", cycle: "yearly", activations: 10 },

  // One-time products (1 year of updates & support, per the Terms)
  "product:wp-audio-player": { label: "WP Audio Player", amount: 1900, plan: "wp-audio-player", cycle: "one-time", activations: 1 },
  "product:learnpress-negative-marking": { label: "LearnPress Negative Marking Addon", amount: 2900, plan: "learnpress-negative-marking", cycle: "one-time", activations: 1 },
  "product:wp-best-portfolio-theme": { label: "WP Best Portfolio Theme", amount: 3900, plan: "wp-best-portfolio-theme", cycle: "one-time", activations: 1 },
  "product:coupon-deals-kit": { label: "Coupon & Deals Kit", amount: 4900, plan: "coupon-deals-kit", cycle: "one-time", activations: 1 },
  "product:wp-scraping-toolkit": { label: "WP Scraping Toolkit", amount: 3900, plan: "wp-scraping-toolkit", cycle: "one-time", activations: 1 },
  "product:auto-job-scraper-poster": { label: "Auto Job Scraper + Poster", amount: 5900, plan: "auto-job-scraper-poster", cycle: "one-time", activations: 1 },
};

const createIntentSchema = Joi.object({
  item: Joi.string().valid(...Object.keys(CATALOG)).required(),
  email: Joi.string().email().required(),
  name: Joi.string().min(2).max(120).required(),
}).options({ stripUnknown: true });

const confirmSchema = Joi.object({
  payment_intent_id: Joi.string().pattern(/^pi_/).required(),
}).options({ stripUnknown: true });

/* ------------------------------------------------------------------ */
/*  Lazy migration — the paymentRef column (Stripe PaymentIntent id)   */
/*  is new. Dev mode's sequelize.sync() won't add it to an existing    */
/*  table, so ensure it here once. Safe to call repeatedly.           */
/* ------------------------------------------------------------------ */
let refColumnChecked = false;
async function ensurePaymentRefColumn() {
  if (refColumnChecked) return;
  try {
    const table = await sequelize.getQueryInterface().describeTable("Licenses");
    if (!table.paymentRef) {
      await sequelize.getQueryInterface().addColumn("Licenses", "paymentRef", {
        type: sequelize.DataTypes.STRING,
        allowNull: true,
        unique: true,
      });
      console.log("[payment] Added paymentRef column to Licenses");
    }
  } catch (err) {
    // 42P01 = table does not exist yet; sync() will create it with the
    // column included straight from the model definition.
    if (err.parent?.code !== "42P01") console.warn("[payment] describeTable:", err.message);
  }
  refColumnChecked = true;
}

/* GET /api/payment/config — lets the frontend know whether real
 * Stripe payments are live or whether to fall back to demo mode. */
router.get("/config", (req, res) => {
  res.json({
    enabled: stripeEnabled(),
    mode: String(process.env.STRIPE_SECRET_KEY || "").startsWith("sk_test") ? "test" : "live",
  });
});

/* POST /api/payment/create-payment-intent */
router.post("/create-payment-intent", async (req, res) => {
  if (!stripeEnabled()) {
    return res.status(503).json({ error: "Payments are not configured on this server." });
  }

  const { error, value } = createIntentSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const entry = CATALOG[value.item];
  try {
    const intent = await stripe.paymentIntents.create({
      amount: entry.amount,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      receipt_email: value.email,
      description: entry.label,
      metadata: {
        item: value.item,
        email: value.email,
        name: value.name.slice(0, 120),
      },
    });

    res.json({
      clientSecret: intent.client_secret,
      amount: entry.amount,
      label: entry.label,
      paymentIntentId: intent.id,
    });
  } catch (err) {
    console.error("[payment] create-payment-intent failed:", err.message);
    res.status(502).json({ error: "Could not reach the payment provider. Try again." });
  }
});

/* POST /api/payment/confirm — verify with Stripe, then create the
 * license. Idempotent: calling it twice for the same PaymentIntent
 * returns the same key instead of creating a duplicate. */
router.post("/confirm", async (req, res) => {
  if (!stripeEnabled()) {
    return res.status(503).json({ error: "Payments are not configured on this server." });
  }

  const { error, value } = confirmSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  await ensurePaymentRefColumn();

  try {
    const intent = await stripe.paymentIntents.retrieve(value.payment_intent_id);
    if (intent.status !== "succeeded") {
      return res.status(402).json({ error: `Payment not completed (status: ${intent.status}).` });
    }

    // Idempotency — a license already tied to this payment is returned as-is
    const existing = await License.findOne({ where: { paymentRef: intent.id } });
    if (existing) {
      return res.json({
        licenseKey: existing.licenseKey,
        email: existing.email,
        plan: existing.plan,
        expiresOn: existing.expiresOn,
      });
    }

    const meta = intent.metadata || {};
    // Any other payment on the same Stripe account must not earn a license.
    const entry = CATALOG[meta.item];
    if (!entry) {
      return res.status(400).json({ error: "This payment is not for a licensed product." });
    }
    const today = new Date().toISOString().slice(0, 10);

    // Retry on astronomically unlikely key collisions
    let license;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        license = await License.create({
          licenseKey: generateLicenseKey(),
          email: meta.email || "unknown@example.com",
          customerName: meta.name || null,
          plan: entry.plan,
          status: "active",
          maxActivations: getMaxActivations(entry.plan) || entry.activations,
          activations: [],
          pricePaid: (intent.amount / 100).toFixed(2),
          billingCycle: entry.cycle === "one-time" ? null : entry.cycle,
          purchasedOn: today,
          expiresOn: getExpiryDate(entry.cycle === "one-time" ? "yearly" : entry.cycle),
          paymentRef: intent.id,
        });
        break;
      } catch (e) {
        if (e.name !== "SequelizeUniqueConstraintError") throw e;
      }
    }
    if (!license) throw new Error("Failed to generate a unique license key");

    console.log(`[payment] License created for ${meta.email} (${entry.label}) — ${intent.id}`);
    res.json({
      licenseKey: license.licenseKey,
      email: license.email,
      plan: license.plan,
      expiresOn: license.expiresOn,
    });
  } catch (err) {
    console.error("[payment] confirm failed:", err.message);
    res.status(500).json({ error: "Could not finalize your order. Contact support with your receipt." });
  }
});

/* ------------------------------------------------------------------ */
/*  Webhook — mounted with express.raw BEFORE express.json so the      */
/*  signature can be verified against the untouched body. Optional:   */
/*  only active when STRIPE_WEBHOOK_SECRET is set. Handles events     */
/*  the dashboard triggers (e.g., refunds) that bypass /confirm.      */
/* ------------------------------------------------------------------ */
webhookRouter.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    if (!stripeEnabled() || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(503).json({ error: "Webhooks not configured." });
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        req.headers["stripe-signature"],
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      if (event.type === "payment_intent.succeeded") {
        // License creation is already handled (and made idempotent) by
        // /confirm — here we only log for reconciliation. If /confirm was
        // never called (e.g., user closed the tab), create the license so
        // the customer's key exists in the DB.
        const intent = event.data.object;
        await ensurePaymentRefColumn();
        const existing = await License.findOne({ where: { paymentRef: intent.id } });
        if (!existing) {
          const meta = intent.metadata || {};
          const entry = CATALOG[meta.item];
          if (entry) {
            await License.create({
              licenseKey: generateLicenseKey(),
              email: meta.email || "unknown@example.com",
              customerName: meta.name || null,
              plan: entry.plan,
              status: "active",
              maxActivations: getMaxActivations(entry.plan) || entry.activations,
              activations: [],
              pricePaid: (intent.amount / 100).toFixed(2),
              billingCycle: entry.cycle === "one-time" ? null : entry.cycle,
              purchasedOn: new Date().toISOString().slice(0, 10),
              expiresOn: getExpiryDate(entry.cycle === "one-time" ? "yearly" : entry.cycle),
              paymentRef: intent.id,
            });
            console.log(`[payment:webhook] License created for ${meta.email} — ${intent.id}`);
          }
        }
      }

      if (event.type === "charge.refunded") {
        const intentId = event.data.object.payment_intent;
        if (intentId) {
          await ensurePaymentRefColumn();
          await License.update(
            { status: "refunded" },
            { where: { paymentRef: intentId } }
          );
          console.log(`[payment:webhook] License refunded — ${intentId}`);
        }
      }

      res.json({ received: true });
    } catch (err) {
      console.error("[payment:webhook] handler failed:", err.message);
      res.status(500).json({ error: "Webhook handler failed" });
    }
  }
);

export default router;
