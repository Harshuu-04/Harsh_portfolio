import { useCallback, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { CertificateViewerModal } from './components/CertificateViewerModal';
import { CertificationsSection } from './components/CertificationsSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FooterSection } from './components/FooterSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiquidBackground } from './components/LiquidBackground';
import { ResearchSection } from './components/ResearchSection';
import { SkillsShowcase3D } from './components/SkillsShowcase3D';
import { WorkSection } from './components/WorkSection';
import type { CertificationItem, ProjectItem } from './data/portfolio';
import { useCopyToClipboard } from './hooks/useCopyToClipboard';

export default function App() {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<CertificationItem | null>(null);
  const { copiedKey, copyText } = useCopyToClipboard(2000);

  const handleCloseDrawer = useCallback(() => {
    setActiveProject(null);
  }, []);

  const handleCloseCertificate = useCallback(() => {
    setActiveCertificate(null);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#E5E7EB]">
      {/* Fixed 60fps interactive liquid mercury surface behind all content */}
      <LiquidBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1">
          <HeroSection copiedKey={copiedKey} onCopy={copyText} />
          <AboutSection />
          <WorkSection onSelectProject={setActiveProject} />
          <ExperienceSection />
          <ResearchSection />
          <CertificationsSection onSelectCertificate={setActiveCertificate} />
          <EducationSection />
          <SkillsShowcase3D />
        </main>

        <FooterSection copiedKey={copiedKey} onCopy={copyText} />
      </div>

      <CaseStudyDrawer project={activeProject} onClose={handleCloseDrawer} />
      <CertificateViewerModal
        certificate={activeCertificate}
        onClose={handleCloseCertificate}
      />
    </div>
  );
}
