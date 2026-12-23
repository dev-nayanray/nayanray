import Hero from "../components/Hero";
import About from "../components/About";
import Service from "../components/Service";
import Learningp from "../components/Learningp";
import Project from "../components/Project";
import Workingp from "../components/Workingp";
import Pricing from "../components/Pricing";
import Blog from "../components/Blog";
import Testimonial from "../components/Testmonial";
import Faq from "../components/Faq";
import Brand from "../components/Brand";
import Contact from "../components/Contact";
import Hiring from "../components/Hiring";
import { useSeo } from "../hooks/useSeo";

const Home = () => {
  useSeo({
    title: "Nayan Ray — Full Stack Engineer: Integrations & AI Workflows",
    description: "Full stack engineer in Bangladesh building WooCommerce integrations, payment flows and AI agents with human approval. Open to remote roles.",
    canonical: "/",
    keywords: ["Nayan Ray", "web developer", "React developer", "WordPress developer", "full stack developer", "freelance developer"],
  });

  return (
    <>
      <Hero />
      <About />
      <Service />
      <Learningp />
      <Project />
      <Workingp />
      <Hiring />
      <Pricing />
      <Blog />
      <Testimonial />
      <Faq />
      <Brand />
      <Contact />
    </>
  );
};

export default Home;
