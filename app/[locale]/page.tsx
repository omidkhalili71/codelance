import { setRequestLocale } from "next-intl/server";

import { Contact } from "../components/contact";
import { Hero } from "../components/hero";
import { Process } from "../components/process";
import { Projects } from "../components/projects";
import { Services } from "../components/services";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Projects />
      <Services />
      <Process />
      <Contact />
    </>
  );
}
