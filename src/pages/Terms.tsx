import LegalLayout from "../components/LegalLayout";
import { PROFILE } from "../data/profile";

/* ------------------------------------------------------------------ */
/*  Terms of Service — covers the portfolio site, freelance services,  */
/*  and digital product licenses (free GPL plugins + paid products).   */
/* ------------------------------------------------------------------ */

const UPDATED = "September 22, 2026";

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="text-brand-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export default function Terms() {
  return (
    <LegalLayout
      title="Terms of Service"
      seoTitle="Terms of Service | Nayan Ray"
      description="Terms governing the use of nayanray.com, digital product licenses (plugins, themes, scripts, SaaS), payments, refunds, and custom development services."
      canonical="/terms"
      updated={UPDATED}
      intro={`These Terms of Service ("Terms") govern your use of ${PROFILE.website} and any purchase of digital products or development services from ${PROFILE.name} ("I", "me"). By using the Site or placing an order you agree to these Terms.`}
      sections={[
        {
          id: "interpretation",
          title: "Interpretation & Acceptance",
          body: (
            <>
              <p>
                These Terms form a binding agreement between you and me. If you do not agree
                with any part of them, do not use the Site or purchase products. Specific
                products may carry additional terms (e.g., a license agreement shown at
                checkout); those supplement, and prevail over, these general Terms where they
                conflict.
              </p>
            </>
          ),
        },
        {
          id: "site-use",
          title: "Acceptable Use",
          body: (
            <>
              <p>You agree NOT to:</p>
              <ul className="space-y-2 my-2">
                <Li>Scrape, harvest, or bulk-download the Site's content without permission.</Li>
                <Li>Probe, scan, or attack the Site, its API, or the license servers.</Li>
                <Li>Misrepresent your identity when submitting forms or orders.</Li>
                <Li>Share, resell, or redistribute paid product files unless the license explicitly allows it.</Li>
                <Li>Use products to violate any applicable law or third-party rights.</Li>
              </ul>
              <p>
                I may suspend access (including license activation) for abuse, without notice
                where necessary to protect the service.
              </p>
            </>
          ),
        },
        {
          id: "products",
          title: "Digital Products & Licenses",
          body: (
            <>
              <p><strong>Free plugins</strong> are released under the GNU GPL v2.0 — free to use, modify, and redistribute under the GPL's terms.</p>
              <p className="mt-2"><strong>Paid products</strong> (premium plugins, themes, scripts, SaaS access) are licensed, not sold. Unless stated otherwise at checkout:</p>
              <ul className="space-y-2 my-2">
                <Li><strong>Personal license</strong> — use on 1 live site.</Li>
                <Li><strong>Business license</strong> — use on up to 3 live sites.</Li>
                <Li><strong>Agency license</strong> — use on up to 10 live sites, including client sites.</Li>
              </ul>
              <p>Every paid license includes:</p>
              <ul className="space-y-2 my-2">
                <Li>1 year of updates and bug fixes from the purchase date.</Li>
                <Li>Support for the licensed product via email.</Li>
                <Li>The right to move the license between sites by deactivating and reactivating.</Li>
              </ul>
              <p>You may NOT:</p>
              <ul className="space-y-2 my-2">
                <Li>Share license keys publicly or with people outside your organization.</Li>
                <Li>Resell, sublicense, or bundle paid products in another product offered for sale.</Li>
                <Li>Remove or obscure copyright notices in the code (attribution lines that GPL permits removing are exempt).</Li>
              </ul>
            </>
          ),
        },
        {
          id: "payments",
          title: "Pricing, Payment & Taxes",
          body: (
            <>
              <p>
                All prices are in US dollars (USD) and are shown before checkout. Subscriptions
                (e.g., SaaS or premium monthly plans) renew automatically until cancelled —
                cancel anytime from your account or by email; cancellation stops future charges
                but does not refund the current period.
              </p>
              <ul className="space-y-2 my-2">
                <Li>Payments are processed securely by Stripe; I accept major cards.</Li>
                <Li>You are responsible for entering accurate billing information.</Li>
                <Li>Prices exclude any applicable VAT/sales tax, which Stripe may add at checkout based on your country.</Li>
                <Li>Promotional pricing applies only during the stated period.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "refunds",
          title: "Refund Policy",
          body: (
            <>
              <p>
                Digital products carry a <strong>14-day money-back guarantee</strong>. If a
                product does not work for your use case, email{" "}
                <a href={`mailto:${PROFILE.email}`} className="text-brand-600 dark:text-brand-300 underline underline-offset-2">{PROFILE.email}</a>{" "}
                within 14 days of purchase and I will refund you in full — no questions asked,
                though feedback on what fell short is always appreciated.
              </p>
              <ul className="space-y-2 my-2">
                <Li>Refunds are issued to the original payment method via Stripe and can take 5–10 business days to appear.</Li>
                <Li>Licenses are voided once refunded; products must stop being used and be removed from your sites.</Li>
                <Li>Custom development work is refunded per the milestones agreed in your project proposal, not under this 14-day policy.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "services",
          title: "Custom Development Services",
          body: (
            <>
              <p>
                For freelance work (custom plugins, themes, scrapers, apps), the scope, price,
                timeline, and payment schedule are defined in a written proposal that you
                approve before work starts. General rules:
              </p>
              <ul className="space-y-2 my-2">
                <Li>Quotations are valid for 14 days unless stated otherwise.</Li>
                <Li>Projects typically start with an agreed upfront payment.</Li>
                <Li>Two rounds of revisions per milestone are included; further changes are quoted separately.</Li>
                <Li>Source code is delivered on final payment. Custom work product ownership transfers to you on full payment unless the proposal says otherwise.</Li>
                <Li>Post-launch support of 30 days covers fixes for bugs in delivered work; new features are quoted as change requests.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "ip",
          title: "Intellectual Property",
          body: (
            <>
              <p>
                The Site's design, branding, logo, and written content (including
                documentation and blog posts) are my property and may not be copied without
                permission. Product names and trademarks belong to their respective owners;
                WordPress, WooCommerce, Telegram, and Stripe are trademarks of their owners
                and this Site is not affiliated with or endorsed by them unless stated.
              </p>
            </>
          ),
        },
        {
          id: "warranties",
          title: "Disclaimers & Warranties",
          body: (
            <>
              <p>
                The Site and products are provided "as is" and "as available." While I test
                everything on real projects, I cannot guarantee uninterrupted operation or
                compatibility with every theme, plugin, hosting environment, or future
                WordPress/WooCommerce version. To the maximum extent permitted by law:
              </p>
              <ul className="space-y-2 my-2">
                <Li>I disclaim implied warranties of merchantability, fitness for a particular purpose, and non-infringement.</Li>
                <Li>I am not liable for indirect, incidental, special, or consequential damages, or for lost profits, data, or business, arising from use of the Site or products.</Li>
                <Li>My total liability for any claim is limited to the amount you paid for the product giving rise to the claim.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "third-party",
          title: "Third-Party Services",
          body: (
            <>
              <p>
                Products may integrate with third-party services (Telegram Bot API, WhatsApp
                Business API, Groq, payment gateways, etc.). Those services have their own
                terms, availability, and pricing, which may change outside my control. You are
                responsible for your accounts on those services.
              </p>
            </>
          ),
        },
        {
          id: "termination",
          title: "Termination",
          body: (
            <>
              <p>
                I may terminate or suspend a license or account for a material breach of
                these Terms (e.g., license-key sharing, attacking the license API). Sections
                on disclaimers, liability, and refunds survive termination. You may stop using
                the Site at any time; deleting your account or data does not itself end
                subscription billing — cancel first, then request deletion.
              </p>
            </>
          ),
        },
        {
          id: "governing-law",
          title: "Governing Law & Disputes",
          body: (
            <>
              <p>
                These Terms are governed by the laws of Bangladesh, with courts in Khulna,
                Bangladesh having exclusive jurisdiction, unless mandatory consumer-protection
                law of your country of residence gives you the right to sue locally. Before
                any formal action, please contact me — I commit to good-faith resolution
                first; nearly everything can be solved with one email.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "Changes to These Terms",
          body: (
            <>
              <p>
                I may update these Terms (e.g., new products, payment methods, or legal
                requirements). The "Last updated" date above reflects the current version;
                material changes are announced on the Site. Orders placed before a change are
                governed by the Terms in force at purchase.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: (
            <>
              <p>
                Questions about these Terms, a license, or an order:
              </p>
              <ul className="space-y-2 my-2">
                <Li>Email: <a href={`mailto:${PROFILE.email}`} className="text-brand-600 dark:text-brand-300 underline underline-offset-2">{PROFILE.email}</a></Li>
                <Li>Phone / WhatsApp: {PROFILE.phone}</Li>
                <Li>Location: {PROFILE.location}</Li>
              </ul>
            </>
          ),
        },
      ]}
    />
  );
}
