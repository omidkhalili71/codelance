import { setRequestLocale } from "next-intl/server";

import { About } from "../components/about";
import { Contact } from "../components/contact";
import { Hero } from "../components/hero";
import { Process } from "../components/process";
import { Projects } from "../components/projects";
// Hidden on request: the section, its stories and its tests stay in the repo
// until the services copy is final, then the two lines below come back.
// import { Services } from "../components/services";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Projects />
      <About />
      {/* <Services /> */}
      <Process />
      <Contact />
    </>
  );
}
