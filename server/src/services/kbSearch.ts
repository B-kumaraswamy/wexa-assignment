import { Article } from "../models/Article";

export async function kbSearch(query: string, limit = 3) {
  // Only published KB in results
  const results = await Article.find(
    { $text: { $search: query }, status: "published" },
    { score: { $meta: "textScore" }, title: 1, body: 1 }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(limit)
    .lean();
  return results;
}
