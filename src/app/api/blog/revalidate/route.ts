import { revalidateTag } from "next/cache";

// POST /api/blog/revalidate — сбросить кэш постов после записи из браузера.
// Ничего не раскрывает и не меняет данные: худшее, что можно сделать, — лишний раз перечитать посты.
export async function POST() {
  revalidateTag("blog", { expire: 0 });
  return new Response(null, { status: 204 });
}
