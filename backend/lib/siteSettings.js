import Joi from "joi";

// Only web links: plain uri() also accepts javascript: and data: URLs.
const webUrl = () => Joi.string().uri({ scheme: ["http", "https"] }).max(500);
const text = (max) => Joi.string().trim().max(max).allow("");

/* Every field is optional: anything left out keeps the site's built-in
 * value. The resume link may be a path on nayanray.com ("/resume/x.pdf")
 * or a full https link (an uploaded file). */
export const siteSettingsSchema = Joi.object({
  name: text(80),
  role: text(120),
  email: Joi.string().trim().email({ tlds: false }).max(200).allow(""),
  phone: Joi.string().trim().pattern(/^\+?[0-9 ()-]{6,20}$/, "phone").allow(""),
  location: text(120),
  timezone: text(40),
  whatsapp: webUrl().allow(""),
  telegram: webUrl().allow(""),
  github: webUrl().allow(""),
  linkedin: webUrl().allow(""),
  resumeUrl: Joi.alternatives()
    .try(Joi.string().pattern(/^\/[A-Za-z0-9/_.-]+\.pdf$/, "site path"), webUrl())
    .allow(""),
  availability: Joi.object({
    open: Joi.boolean(),
    text: text(160),
  }),
  facts: Joi.array()
    .items(Joi.object({ value: text(40).required(), label: text(60).required() }))
    .max(6),
});

export const SITE_SETTINGS_KEY = "site";
