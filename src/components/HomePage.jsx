/**
 * HomePage.jsx — landing page shell.
 *
 * Renders the redesigned homepage (./home/ShikshaHome.jsx — 10 real,
 * CMS-wired section components) which replaced the previous single-file
 * ./home/HomeGreen.jsx implementation.
 */
import Navbar from "./Navbar";
import Footer from "./Footer";
import ShikshaHome from "./home/ShikshaHome";
import DemoVideoButton from "./home/DemoVideoButton";

const HomePage = () => {
  return (
    <div className="page-content">
      <Navbar />
      {/* Stays mounted with its floating button hidden: Hero's own inline
          "Watch the demo" link (design_handoff_homepage_v5 §6.5) dispatches
          PLAY_DEMO_EVENT, and this is still the only thing listening for it
          and rendering the lightbox — only the duplicate FAB is hidden here. */}
      <DemoVideoButton hideFab />
      <ShikshaHome />
      <Footer />
    </div>
  );
};

export default HomePage;
