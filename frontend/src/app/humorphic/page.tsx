'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { AnatomyHUDSection } from '@/components/sections/AnatomyHUDSection';
import { ChallengesSection } from '@/components/sections/ChallengesSection';
import { JourneySection } from '@/components/sections/JourneySection';
import { OurWorkSection } from '@/components/sections/OurWorkSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { TechStackSection } from '@/components/sections/TechStackSection';
const Viewer = dynamic(() => import('@/components/3d/ModelViewer').then(m => m.ModelViewer), { ssr: false });

export default function LabPage() {
  const [part, setPart] = useState('head');
  const [models, setModels] = useState<{title:string; url:string}[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const update = () => setModels((window as any).labContent?.models || []);
    update();
    document.addEventListener('lab-content',update);
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return () => document.removeEventListener('lab-content',update);
  }, []);

  return (
    <div className="lab-content">
      <div className="lab-intro">
        <img src="/copper.png" alt="" width="96" height="96" />
        <h1>Inside HumorPHiC labs</h1>
        <p>Explore the prototype, follow the build and meet the team.</p>
        <nav aria-label="Lab sections">
          {['Anatomy','Challenges','Journey','Our work','Stats','Tech stack'].map(title =>
            <a key={title} href={'#' + title.toLowerCase().replace(' ', '-')}>{title}</a>
          )}
        </nav>
      </div>
      <FeaturesSection />
      <AnatomyHUDSection selectedPart={part} onSelectPart={setPart} />
      {!!models.length && <section id="anatomy-models" className="px-6 text-center">
        <h2>3D anatomy</h2>
        <div className="flex justify-center flex-wrap gap-3 my-6">{models.map((m,i)=>
          <button className="hp-action" key={m.url} aria-pressed={i===active} onClick={()=>setActive(i)}>{m.title}</button>
        )}</div>
        <Viewer key={(models[active]||models[0]).url} modelUrl={(models[active]||models[0]).url} className="h-[520px]" />
      </section>}
      <ChallengesSection />
      <JourneySection />
      <OurWorkSection />
      <div data-studio-gallery="" className="grid gap-6 px-6 sm:grid-cols-2" />
      <StatsSection />
      <TechStackSection />
    </div>
  );
}
