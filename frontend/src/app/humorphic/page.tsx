'use client';

import { useEffect, useState } from 'react';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { AnatomyHUDSection } from '@/components/sections/AnatomyHUDSection';
import { ChallengesSection } from '@/components/sections/ChallengesSection';
import { JourneySection } from '@/components/sections/JourneySection';
import { OurWorkSection } from '@/components/sections/OurWorkSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { TechStackSection } from '@/components/sections/TechStackSection';

export default function LabPage() {
  const [part, setPart] = useState('head');
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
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
      <ChallengesSection />
      <JourneySection />
      <OurWorkSection />
      <StatsSection />
      <TechStackSection />
    </div>
  );
}
