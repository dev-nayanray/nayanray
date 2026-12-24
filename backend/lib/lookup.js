/* Where-clause for /:id routes that accept a numeric id or a slug. Anything
 * that isn't a valid Postgres integer is treated as a slug (no 500 on "abc"). */
export const byIdOrSlug = (param) =>
  /^\d{1,9}$/.test(param) ? { id: Number(param) } : { slug: param };
