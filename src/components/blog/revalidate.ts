// После записи в базу сбрасываем серверный кэш постов (см. src/lib/blog.ts).
export const revalidateBlog = () => fetch("/api/blog/revalidate", { method: "POST" }).catch(() => {});
