import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import SpecSheet from "@/components/SpecSheet";
import Provenance from "@/components/Provenance";
import BrickStack from "@/components/BrickStack";
import Offer from "@/components/Offer";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <SpecSheet />
        <Provenance />
        <BrickStack />
        <Offer />
      </main>
    </>
  );
}
