import { notFound } from "next/navigation";
import themesData from "@/data/themes.json";

export async function generateMetadata({ params }) {
  const { themeId } = await params;
  const theme = themesData.find((t) => t.id === themeId);
  return {
    title: theme ? `Contoh undangan ${theme.name}` : "Halaman tidak ditemukan",
    description: theme?.description,
  };
}

export default async function Layout({ children, params }) {
  const { themeId } = await params;
  if (!themesData.some((t) => t.id === themeId)) notFound();
  return children;
}
