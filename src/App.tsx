import { useCallback, useState } from 'react';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { ExperienceSection } from './components/ExperienceSection';
import { FooterSection } from './components/FooterSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiquidBackground } from './components/LiquidBackground';
import { ResearchEducationSection } from './components/ResearchEducationSection';
import { SkillsShowcase3D } from './components/SkillsShowcase3D';
import { WorkSection } from './components/WorkSection';
import type { ProjectItem } from './data/portfolio';
import { useCopyToClipboard } from './hooks/useCopyToClipboard';

export default function App() {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const { copiedKey, copyText } = useCopyToClipboard(2000);

  const handleCloseDrawer = useCallback(() => {
    setActiveProject(null);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#E5E7EB]">
      {/* Fixed 60fps interactive liquid mercury surface behind all content */}
      <LiquidBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1">
          <HeroSection copiedKey={copiedKey} onCopy={copyText} />
          <WorkSection onSelectProject={setActiveProject} />
          <ExperienceSection />
          <ResearchEducationSection />
          <SkillsShowcase3D />
        </main>

        <FooterSection copiedKey={copiedKey} onCopy={copyText} />
      </div>

      <CaseStudyDrawer project={activeProject} onClose={handleCloseDrawer} />
    </div>
  );
}
