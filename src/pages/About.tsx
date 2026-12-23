import About from "../components/About";
import Premium from "../components/Premium";
import { useSeo } from "../hooks/useSeo";

const AboutPage = () => {
  useSeo({
    title: "About Nayan Ray — Full Stack Engineer",
    description: "Full Stack Engineer in Bangladesh building WooCommerce integrations, payment flows and AI workflows. Open to remote roles and freelance projects.",
    canonical: "/about",
    keywords: ["Nayan Ray", "full stack developer", "WordPress developer", "React developer", "freelance developer Bangladesh"],
  });

  return (
    <>
      <About />
      <Premium />
    </>
  );
};

export default AboutPage;
