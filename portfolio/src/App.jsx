import "./index.css";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { initLenis, destroyLenis } from "./lib/scroll";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";
import GenieScroll from "./components/GenieScroll";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Showreel from "./components/Showreel";
import Intro from "./components/Intro";
import Projects from "./components/Projects";
import ClientProjects from "./components/ClientProjects";
import Capabilities from "./components/Capabilities";
import About from "./components/About";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("is-booting", !loaded && !reduced);
    return () => root.classList.remove("is-booting");
  }, [loaded, reduced]);

  useEffect(() => {
    if (!loaded) return;
    initLenis({ reducedMotion: reduced ?? false });
    return () => destroyLenis();
  }, [loaded, reduced]);

  const handlePreloadDone = useCallback(() => setLoaded(true), []);

  return (
    <>
      {loaded && <Cursor />}
      <Preloader onDone={handlePreloadDone} />
      <a
        href="#main"
        style={{
          position: "fixed",
          top: -100,
          left: 16,
          zIndex: 300,
          background: "#111111",
          color: "#F5EDC9",
          padding: "12px 20px",
          borderRadius: 999,
          fontFamily: "'Space Mono', monospace",
          fontSize: 12,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          transition: "top 0.2s ease",
        }}
        onFocus={(e) => (e.currentTarget.style.top = "16px")}
        onBlur={(e) => (e.currentTarget.style.top = "-100px")}
      >
        Skip to content
      </a>
      <Nav />
      <GenieScroll>
        <main id="main">
          <Hero ready={loaded} />
          <Intro />
          <ClientProjects />
          <Projects />
          <Capabilities />
          <About />
          <Certificates />
          <Showreel />
          <Contact />
        </main>
        <Footer />
      </GenieScroll>
    </>
  );
}
