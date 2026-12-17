import { useState } from "react";
import Scene3D from "./scene/Scene3D";
import HeartBurst from "./components/HeartBurst";
import Intro from "./components/Intro";
import MusicButton from "./components/MusicButton";
import Hero from "./components/Hero";
import Nicknames from "./components/Nicknames";
import Letters from "./components/Letters";
import Reasons from "./components/Reasons";
import { Finale, Wish } from "./components/WishFinale";
import { startMusic } from "./lib/music";

export default function App() {
  const [opened, setOpened] = useState(false);
  const [music, setMusic] = useState(false);
  const [introGone, setIntroGone] = useState(false);

  return (
    <div dir="rtl" className="relative min-h-screen font-body">
      <Scene3D />
      <HeartBurst />

      {!introGone && (
        <Intro
          onOpen={() => {
            startMusic();
            setMusic(true);
            window.setTimeout(() => setOpened(true), 500);
            window.setTimeout(() => setIntroGone(true), 1600);
          }}
        />
      )}

      {opened && (
        <>
          <MusicButton on={music} setOn={setMusic} />
          <main className="relative z-10">
            <Hero />
            <Nicknames />
            <Letters />
            <Reasons />
            <Wish />
            <Finale />
          </main>
        </>
      )}
    </div>
  );
}
