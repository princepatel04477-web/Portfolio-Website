import { Nav } from "@/components/Nav";
import { Perf } from "@/components/Perf";
import { Room } from "@/components/Room";
import { Career, Contact, Footer, Process, Services } from "@/components/Sections";
import { Credentials, Testimonials } from "@/components/Testimonials";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main" className="page">
        <Room />
        <Testimonials />
        <Credentials />
        <Work />
        <Services />
        <Process />
        <Career />
        <Contact />
      </main>
      <Footer />
      <Perf />
    </>
  );
}
