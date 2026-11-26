import { setRequestLocale } from "next-intl/server";

import { Hero } from "../components/hero";
import { Projects } from "../components/projects";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Projects />
    </>
  );
}
