// import React, { useState } from "react";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import VolumeUp from "@mui/icons-material/VolumeUp";
import SportsKabaddi from "@mui/icons-material/SportsKabaddi";
import KeyboardIcon from "@mui/icons-material/Keyboard";
import MenuBook from "@mui/icons-material/MenuBook";
import Search from "@mui/icons-material/Search";
import BarChart from "@mui/icons-material/BarChart";
import Mic from "@mui/icons-material/Mic";
import LightMode from "@mui/icons-material/LightMode";
import DarkMode from "@mui/icons-material/DarkMode";
import PlayArrow from "@mui/icons-material/PlayArrow";
import ArrowForward from "@mui/icons-material/ArrowForward";
import CheckCircle from "@mui/icons-material/CheckCircle";

export default function ChinesePracticeUI() {
//   const [dark, setDark] = useState(true);
//   const [activeTab, setActiveTab] = useState("flash");

  return (
    <div className={ "min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 text-slate-900 dark:text-slate-100"}>
      <header className="mx-auto max-w-7xl px-4 md:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 items-center rounded-3xl border border-slate-200/60 dark:border-slate-700/60 bg-white/70 dark:bg-slate-800/50 backdrop-blur p-6 md:p-10 shadow-sm">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight">Luyện tập Tiếng Trung — UI Only</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Giao diện đẹp, hiện đại, thuần JSX + Tailwind + MUI Icons.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#practice" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 text-white px-4 py-2 shadow hover:bg-indigo-700">
                <PlayArrow className="h-5 w-5" /> Trải nghiệm nhanh
              </a>
              <a href="#features" className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                Tính năng <ArrowForward className="h-4 w-4" />
              </a>
            </div>
          
          </div>
          <div className="grid grid-cols-2 gap-3">
            <PreviewCard icon={<SportsKabaddi />} title="Flashcards" desc="Ôn thẻ SRS" />
            <PreviewCard icon={<KeyboardIcon />} title="Gõ Pinyin" desc="Đổi dấu từ số" />
            <PreviewCard icon={<MenuBook />} title="Trắc nghiệm" desc="Nhiều lựa chọn" />
            <PreviewCard icon={<BarChart />} title="Tiến độ" desc="Đồ thị học tập" />
          </div>
        </div>
      </header>

      <section id="features" className="mx-auto max-w-7xl px-4 md:px-8 py-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">Điểm nổi bật</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <Feature icon={<VolumeUp />} title="Phát âm nhanh" desc="Nút nghe minh hoạ (UI)." />
          <Feature icon={<Mic />} title="Luyện nói" desc="Nút micro (UI)." />
          <Feature icon={<AutoAwesome />} title="Pinyin auto" desc="Nhập số → hiển thị dấu (mock)." />
        </div>
      </section>

     
    </div>
  );
}

function NavItem({ label, icon }) {
  return (
    <a href="#" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
      {icon} <span>{label}</span>
    </a>
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs bg-white/70 dark:bg-slate-800/60">{children}</span>
  );
}

function PreviewCard({ icon, title, desc }) {
  return (
    <div className="rounded-2xl border border-slate-200/60 dark:border-slate-700/60 bg-white/70 dark:bg-slate-800/50 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200"><span className="text-indigo-600 dark:text-indigo-400">{icon}</span> <b>{title}</b></div>
      <div className="text-sm text-slate-600 dark:text-slate-300 mt-1">{desc}</div>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div className="rounded-2xl border border-slate-200/60 dark:border-slate-700/60 bg-white/70 dark:bg-slate-800/50 p-5">
      <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">{icon}<span className="font-semibold">{title}</span></div>
      <div className="text-sm text-slate-600 dark:text-slate-300">{desc}</div>
    </div>
  );
}
