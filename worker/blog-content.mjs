import sanitize from "sanitize-html";

const allowedTags = [
  ...new Set([
    ...sanitize.defaults.allowedTags,
    "aside",
    "img",
    "sup",
    "hr",
  ]),
];

const allowedAttributes = {
  ...sanitize.defaults.allowedAttributes,
  a: ["href", "name", "target", "rel"],
  img: ["src", "alt", "title", "width", "height", "loading"],
  aside: ["data-highlight-block"],
};

export function sanitizeBlogContent(content) {
  return sanitize(String(content || ""), {
    allowedTags,
    allowedAttributes,
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
  });
}
