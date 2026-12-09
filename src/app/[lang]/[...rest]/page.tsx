import { notFound } from "next/navigation";

// Корневой макет живёт в [lang], поэтому несуществующие адреса ловим здесь — и показываем нашу 404.
export default function CatchAll() {
  notFound();
}
