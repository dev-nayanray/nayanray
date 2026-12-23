import sanitizeHtml from "sanitize-html";

/* Blog bodies are rendered as HTML on the public site, so scripts, event
 * handlers and javascript: links are stripped before anything is stored. */
export const sanitizeBlogHtml = (html) =>
  sanitizeHtml(html || "", {
    allowedTags: [
      "h2", "h3", "h4", "p", "br", "hr", "ul", "ol", "li", "blockquote",
      "strong", "b", "em", "i", "u", "s", "code", "pre", "a", "img",
      "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      th: ["scope"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: attribs.target === "_blank"
          ? { ...attribs, rel: "noopener noreferrer" }
          : attribs,
      }),
    },
  });
