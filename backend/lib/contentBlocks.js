import Joi from "joi";

/* Portfolio sections edited in the admin panel and stored as JSON in the
 * SiteSettings table, one row per key. The public site reads them from
 * GET /api/content and keeps its built-in versions for any key that has
 * never been saved. */

const webUrl = () => Joi.string().uri({ scheme: ["http", "https"] }).max(500);
// Images may be a file on nayanray.com ("/work/x.webp") or a full https link.
const imageRef = () =>
  Joi.alternatives().try(Joi.string().pattern(/^\/[A-Za-z0-9/_.-]+$/, "site path").max(300), webUrl());
const text = (max) => Joi.string().trim().max(max);
const slug = () => Joi.string().pattern(/^(?!\d+$)[a-z0-9]+(-[a-z0-9]+)*$/, "slug").max(255);
const tags = (maxItems, maxLen) => Joi.array().items(text(maxLen).min(1)).max(maxItems);

const caseStudy = Joi.object({
  name: text(120).min(1).required(),
  slug: slug().allow(""),
  image: imageRef().allow(""),
  problem: text(600).min(1).required(),
  built: text(1000).min(1).required(),
  result: text(300).allow(""),
  stack: tags(12, 40).default([]),
  github: webUrl().allow(""),
  liveUrl: webUrl().allow(""),
  note: text(120).allow(""),
});

const experienceItem = Joi.object({
  year: text(40).min(1).required(),
  title: text(120).min(1).required(),
  company: text(160).min(1).required(),
  description: text(1000).min(1).required(),
  achievements: tags(6, 60).default([]),
});

const currentWorkItem = Joi.object({
  name: text(120).min(1).required(),
  tech: text(300).min(1).required(),
  status: text(40).min(1).required(),
});

export const CONTENT_BLOCKS = {
  caseStudies: Joi.array().items(caseStudy).max(12),
  experience: Joi.array().items(experienceItem).max(12),
  currentWork: Joi.array().items(currentWorkItem).max(8),
};

export const CONTENT_KEYS = Object.keys(CONTENT_BLOCKS);
