import useSmoothScroll from './hooks/useSmoothScroll.js';
import Header from './components/Header.jsx';
import NeuralEarth from './components/NeuralEarth.jsx';
import Hero from './sections/Hero.jsx';
import Outcomes from './sections/Outcomes.jsx';
import HowItWorks from './sections/HowItWorks.jsx';
import DesignedFor from './sections/DesignedFor.jsx';
import Integrations from './sections/Integrations.jsx';
import LetsWorkTogether from './sections/LetsWorkTogether.jsx';
import ServicesNetwork from './sections/ServicesNetwork.jsx';
import Works from './sections/Works.jsx';
import SiteFooter from './components/SiteFooter.jsx';

export default function App() {
  useSmoothScroll();

  return (
    <>
      <Header />
      <NeuralEarth />

      <main className="app">
              <Hero />
        <Outcomes />
        <HowItWorks />
        <DesignedFor />
        <Integrations />
        <LetsWorkTogether />
        <ServicesNetwork />
        <Works />
      </main>
      <SiteFooter />
    </>
  );
}
