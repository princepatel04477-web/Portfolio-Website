import { Nav } from "@/components/Nav";
import { Perf } from "@/components/Perf";
import { Room } from "@/components/Room";
import { Process } from "@/components/Process";
import { Reveals } from "@/components/Reveals";
import { Career, Contact, Footer, Services } from "@/components/Sections";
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
      <Reveals />
      <Perf />
    </>
  );
}
