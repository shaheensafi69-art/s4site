import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SerumScrollCanvas from "@/components/SerumScrollCanvas";
import HomeWidgets from "@/components/HomeWidgets";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#F8F8FA] text-zinc-900 overflow-x-clip selection:bg-[#B27B66]/20">
      {/* Floating Clearmorphic Navigation Bar */}
      <Header />

      {/* Main Full-Screen 4D Sticky Scroll Canvas */}
      <main className="relative w-full">
        <SerumScrollCanvas />

        {/* Rich Interactive Botanical & Clinical Dossier Widgets */}
        <HomeWidgets />
      </main>

      {/* Luxury Haute Botanical Lab Footer */}
      <Footer />
    </div>
  );
}

