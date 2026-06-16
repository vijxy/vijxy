import { ChevronRight, ExternalLink, Instagram, Linkedin, Mail, MoveUpRight, Send, Youtube } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { HTMLMotionProps, MotionProps, Variants } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ContactForm } from './ContactForm';

type FadeInProps = {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
};

function FadeIn({ children, delay = 0, duration = 0.7, x = 0, y = 30, className }: FadeInProps) {
  const MotionTag = motion.create('div');
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </MotionTag>
  );
}

type MagnetProps = {
  children: React.ReactNode;
  className?: string;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
};

function Magnet({ children, className, padding = 150, strength = 3, activeTransition = 'transform 0.3s ease-out', inactiveTransition = 'transform 0.6s ease-in-out' }: MagnetProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('translate3d(0px, 0px, 0px)');
  const [transition, setTransition] = useState(inactiveTransition);
  const [isIdleMotion, setIsIdleMotion] = useState(false);
  const idleTimeoutRef = useRef<number | null>(null);
  const touchLikePointerRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: none), (pointer: coarse)');

    const updateTouchLikePointer = () => {
      touchLikePointerRef.current = mediaQuery.matches;
      setIsIdleMotion(mediaQuery.matches);
    };

    updateTouchLikePointer();

    // For desktop: start idle motion after 800ms
    let initialIdleTimeoutId: number | null = null;
    if (!mediaQuery.matches) {
      initialIdleTimeoutId = window.setTimeout(() => {
        setIsIdleMotion(true);
      }, 800);
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', updateTouchLikePointer);
      return () => {
        mediaQuery.removeEventListener('change', updateTouchLikePointer);
        if (initialIdleTimeoutId !== null) {
          window.clearTimeout(initialIdleTimeoutId);
        }
      };
    }

    mediaQuery.addListener(updateTouchLikePointer);
    return () => {
      mediaQuery.removeListener(updateTouchLikePointer);
      if (initialIdleTimeoutId !== null) {
        window.clearTimeout(initialIdleTimeoutId);
      }
    };
  }, []);

  useEffect(() => {
    if (!isIdleMotion) return;

    const intervalId = window.setInterval(() => {
      const element = ref.current;
      if (!element) return;

      const wobbleX = (Math.random() - 0.5) * 40;
      const wobbleY = (Math.random() - 0.5) * 35;
      const wobbleRotate = (Math.random() - 0.5) * 15;

      setTransform(`translate3d(${wobbleX}px, ${wobbleY}px, 0px) rotate(${wobbleRotate}deg)`);
      setTransition('transform 1.2s ease-in-out');
    }, 1600);

    return () => window.clearInterval(intervalId);
  }, [isIdleMotion]);

  function setIdleTimeout() {
    if (idleTimeoutRef.current) {
      window.clearTimeout(idleTimeoutRef.current);
    }

    idleTimeoutRef.current = window.setTimeout(() => {
      setIsIdleMotion(true);
    }, 1400);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element) return;

    if (touchLikePointerRef.current || event.pointerType !== 'mouse') {
      setIsIdleMotion(true);
      return;
    }

    const rect = element.getBoundingClientRect();
    const pointerX = event.clientX;
    const pointerY = event.clientY;
    const isInside =
      pointerX >= rect.left - padding &&
      pointerX <= rect.right + padding &&
      pointerY >= rect.top - padding &&
      pointerY <= rect.bottom + padding;

    if (!isInside) {
      setTransform('translate3d(0px, 0px, 0px)');
      setTransition(inactiveTransition);
      setIdleTimeout();
      return;
    }

    setIsIdleMotion(false);

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const offsetX = (pointerX - centerX) / strength;
    const offsetY = (pointerY - centerY) / strength;
    setTransform(`translate3d(${offsetX}px, ${offsetY}px, 0px)`);
    setTransition(activeTransition);
    setIdleTimeout();
  }

  function handleLeave() {
    setTransform('translate3d(0px, 0px, 0px)');
    setTransition(inactiveTransition);
    setIdleTimeout();
  }

  return (
    <div ref={ref} className={className} onPointerMove={handleMove} onPointerLeave={handleLeave} style={{ willChange: 'transform', transform, transition }}>
      {children}
    </div>
  );
}

type AnimatedTextProps = {
  text: string;
  className?: string;
};

function AnimatedText({ text, className }: AnimatedTextProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });
  const words = text.trim().split(/\s+/);
  let characterIndex = 0;

  return (
    <p ref={ref} className={className}>
      {words.map((word, wordIndex) => {
        const characters = Array.from(word);
        return (
          <span key={`${word}-${wordIndex}`} className="inline-flex whitespace-nowrap">
            {characters.map((character) => {
              const start = characterIndex / Math.max(text.length, 1);
              const end = start + 1 / Math.max(text.length, 1);
              const opacity = useTransform(scrollYProgress, [start, end], [0.2, 1]);
              const AnimatedSpan = motion.create('span');
              const currentIndex = characterIndex;
              characterIndex += 1;
              return (
                <span key={`${character}-${wordIndex}-${currentIndex}`} className="relative inline-block">
                  <span className="invisible">{character}</span>
                  <AnimatedSpan className="absolute inset-0" style={{ opacity }}>
                    {character}
                  </AnimatedSpan>
                </span>
              );
            })}
            {wordIndex < words.length - 1 ? <span className="inline-block w-[0.35em]" aria-hidden="true" /> : null}
          </span>
        );
      })}
    </p>
  );
}

type ServiceItem = {
  number: string;
  title: string;
  description: string;
};

type ProjectCard = {
  number: string;
  category: string;
  name: string;
  images: [string, string, string];
};

const marqueeImages = [
  '/tools/photoshop.png',
  '/tools/premiere-pro.png',
  '/tools/illustrator.png',
  '/tools/after-effects.png',
  '/tools/davinci-resolve.png',
  '/tools/canva.png',
  '/tools/filmora.png',
  '/tools/final-cut-pro.png',
  '/tools/claude.png',
  '/tools/openai.png',
  '/tools/remotion.png',
  '/tools/ai.png',
];

const services: ServiceItem[] = [
  {
    number: '01',
    title: 'Short & Long-Form Video Editing',
    description:
      'Full-service editing for short-form (Reels, TikToks, Shorts) and long-form (YouTube episodes, promos). I focus on attention-grabbing openings, story-driven pacing, clean cuts, and platform-optimized exports to boost watch time and audience retention.',
  },
  {
    number: '02',
    title: 'Brand Story Ads',
    description:
      'Edit high-converting ad creatives for Instagram, YouTube, and Meta with sharp hooks, clean pacing, and scroll-stopping visuals.',
  },
  {
    number: '03',
    title: 'Motion Graphics & Kinetic Type',
    description:
      'Enhance content with custom lower thirds, animated captions, logo stings, and bold typography built for modern audiences.',
  },
  {
    number: '04',
    title: 'Graphic Design for Content',
    description:
      'Design thumbnails, social creatives, title cards, and brand assets that keep every touchpoint visually consistent and premium.',
  },
  {
    number: '05',
    title: 'Color Grading & Finishing',
    description:
      'Balance and grade footage for a polished cinematic look, then deliver export-ready masters optimized for each platform.',
  },
];

const projects: ProjectCard[] = [
  {
    number: '01',
    category: 'Client Campaign',
    name: 'PulseFit Launch Reels',
    images: [
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055344_5eff02e0-87a5-41ce-b64f-eb08da8f33db.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055431_11d841fd-8b41-46a5-82e4-b04f2407a7d8.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055451_e317bf2d-28d4-48cc-86b0-6f72f25b6327.png&w=1280&q=85',
    ],
  },
  {
    number: '02',
    category: 'Brand Design',
    name: 'Aura Visual System',
    images: [
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055654_911201c5-36d9-4bc6-bac7-331adfce159f.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055723_5ceda0b8-d9c2-4665-b2e3-83ba19ba76d1.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055753_adc5dcbd-a8e6-49c0-b43a-9b030d835cea.png&w=1280&q=85',
    ],
  },
  {
    number: '03',
    category: 'YouTube Production',
    name: 'Solaris Growth Series',
    images: [
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055759_963cfb0b-4bd1-4b0f-9d0a-09bd6cf95b2f.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_060108_438f781a-9846-4dcc-89ab-c4e6cb830f5b.png&w=1280&q=85',
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055818_9d062121-ad7e-46b9-999a-1a6a692ef1ee.png&w=1280&q=85',
    ],
  },
];

const heroAvatarUrl = new URL('../vijay_avatar.png', import.meta.url).href;

function scrollToSection(targetId: string) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.replaceState(null, '', `#${targetId}`);
}

function BehanceIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M8.5 10.2c1.1 0 1.8-.5 1.8-1.5 0-1.1-.8-1.5-1.8-1.5H5.9v3h2.6Zm.1 5.2c1.2 0 2-.5 2-1.7 0-1.1-.8-1.6-2-1.6H5.9v3.3h2.7ZM3.7 4.7h5.3c2.8 0 4.6 1.2 4.6 3.7 0 1.5-.8 2.5-2 3.1 1.5.5 2.5 1.6 2.5 3.5 0 3-2.4 4.2-5.2 4.2H3.7V4.7Zm11.8 4.1h6.8v1.6h-6.8V8.8Zm4 3.4c2 0 3.2 1.2 3.2 3.2 0 .3 0 .5-.1.8h-5.6c.2 1.1 1 1.6 2.1 1.6.8 0 1.4-.3 1.7-.8h1.6c-.5 1.8-2 2.8-3.6 2.8-2.4 0-4-1.7-4-4.1 0-2.3 1.7-4 4.1-4Zm1.6 3.3c-.1-.9-.7-1.4-1.7-1.4-1 0-1.6.5-1.8 1.4h3.5Z" />
    </svg>
  );
}

type ContactButtonProps = {
  targetId?: string;
  label?: string;
};

function ContactButton({ targetId = 'contact', label = 'Contact Me' }: ContactButtonProps) {
  return (
    <button
      type="button"
      onClick={() => scrollToSection(targetId)}
      className="inline-flex items-center justify-center rounded-full border-2 border-white bg-[linear-gradient(123deg,#18011F_7%,#B600A8_37%,#7621B0_72%,#BE4C00_100%)] px-8 py-3 text-xs font-medium uppercase tracking-widest text-white shadow-[0px_4px_4px_rgba(181,1,167,0.25),4px_4px_12px_#7721B1_inset] outline outline-2 outline-white outline-offset-[-3px] transition-opacity duration-200 hover:opacity-90 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
    >
      {label}
    </button>
  );
}

type NavLinkProps = {
  label: string;
  targetId: string;
};

function NavLink({ label, targetId }: NavLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      onClick={(event) => {
        event.preventDefault();
        scrollToSection(targetId);
      }}
      className="text-sm font-medium uppercase tracking-wider transition-opacity duration-200 hover:opacity-70 md:text-lg lg:text-[1.4rem]"
    >
      {label}
    </a>
  );
}

function LiveProjectButton() {
  return (
    <button className="inline-flex items-center justify-center rounded-full border-2 border-[#D7E2EA] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 hover:bg-[#D7E2EA]/10 sm:px-10 sm:py-3.5 sm:text-base">
      Case Study
    </button>
  );
}

function HeroSection() {
  return (
    <section className="relative flex h-screen flex-col overflow-x-clip bg-[#0C0C0C]">
      <nav className="flex items-center justify-between px-6 pt-6 text-[#D7E2EA] md:px-10 md:pt-8">
        <NavLink label="About" targetId="about" />
        <NavLink label="Services" targetId="services" />
        <NavLink label="Projects" targetId="projects" />
        <NavLink label="Contact" targetId="contact" />
      </nav>

      <div className="pointer-events-none relative flex flex-1 px-6 md:px-10">
        <FadeIn delay={0.15} y={40} className="absolute left-0 right-0 top-6 overflow-hidden px-6 sm:top-4 md:px-10 md:top-0">
          <h1 className="hero-heading w-full whitespace-nowrap text-center text-[13vw] font-black uppercase leading-none tracking-tight sm:text-[14vw] md:text-[15vw] lg:text-[16vw]">
            Hi, i&apos;m vijay
          </h1>
        </FadeIn>

        <FadeIn delay={0} y={30} className="absolute inset-0 z-20 pointer-events-auto flex items-center justify-center px-6 md:inset-x-0 md:top-[37%] md:block md:-translate-y-1/2 md:px-0 lg:top-[36%] xl:top-[35%]">
          <div className="flex justify-center">
            <div className="w-[45vw] max-w-[270px] min-w-[180px] shrink-0 sm:w-[45vw] sm:max-w-[330px] sm:min-w-[210px] md:w-[min(60vw,588px)] lg:w-[420px] xl:w-[486px]">
              <Magnet padding={150} strength={3} activeTransition="transform 0.3s ease-out" inactiveTransition="transform 0.6s ease-in-out">
                <img
                  src={heroAvatarUrl}
                  alt="Vijay portrait"
                  className="h-auto w-full select-none object-contain"
                  loading="eager"
                />
              </Magnet>
            </div>
          </div>
        </FadeIn>

        <div className="absolute inset-x-6 bottom-0 z-30 flex items-end justify-between gap-6 pb-5 pt-4 sm:inset-x-6 sm:gap-8 sm:pb-6 sm:pt-0 md:inset-x-10 md:pb-8">
          <FadeIn delay={0.35} y={20} className="pointer-events-auto max-w-[150px] text-[clamp(0.72rem,1.2vw,1.2rem)] font-light uppercase leading-snug tracking-wide text-[#D7E2EA] sm:max-w-[200px] md:max-w-[240px]">
            <p>Video editor and graphic designer crafting bold visuals, clean motion, and memorable brand stories.</p>
          </FadeIn>

          <FadeIn delay={0.5} y={20} className="pointer-events-auto">
            <ContactButton />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

function MarqueeRow({ images, direction, offset }: { images: string[]; direction: 'left' | 'right'; offset: number }) {
  const x = direction === 'right' ? offset - 200 : -(offset - 200);
  const repeated = useMemo(() => [...images, ...images, ...images], [images]);

  return (
    <motion.div className="flex gap-3" style={{ x, willChange: 'transform' }}>
      {repeated.map((image, index) => (
        <img
          key={`${image}-${index}`}
          src={image}
          alt={`Preview ${index + 1}`}
          loading="lazy"
          className="h-[270px] w-[420px] rounded-2xl object-cover"
        />
      ))}
    </motion.div>
  );
}

function MarqueeSection() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollY } = useScroll();
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const updateOffset = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.3);
    };

    updateOffset();
    const unsubscribe = scrollY.on('change', updateOffset);
    window.addEventListener('resize', updateOffset, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener('resize', updateOffset);
    };
  }, [scrollY]);
  return (
    <section ref={sectionRef} className="overflow-x-clip bg-[#0C0C0C] pt-24 pb-10 sm:pt-32 md:pt-40">
      <div className="flex flex-col gap-3">
        <MarqueeRow images={marqueeImages.slice(0, 6)} direction="right" offset={offset} />
        <MarqueeRow images={marqueeImages.slice(6)} direction="left" offset={offset} />
      </div>
    </section>
  );
}

function AboutSection() {
  const aboutText =
    "I am Vijay, a video editor and graphic designer focused on turning raw ideas into polished visual stories. I work across reels, ads, YouTube episodes, and branded design systems to deliver work that is fast, intentional, and built for attention. If your content needs stronger storytelling and sharper visuals, I can help.";

  return (
    <section id="about" className="relative min-h-screen overflow-x-clip px-5 py-20 sm:px-8 md:px-10">
      <FadeIn delay={0} y={40} className="flex justify-center">
        <h2 className="hero-heading max-w-5xl text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight">
          About me
        </h2>
      </FadeIn>

      <div className="relative mx-auto mt-10 flex min-h-[calc(100vh-12rem)] max-w-6xl flex-col items-center justify-center gap-16 sm:mt-14 sm:gap-20 md:mt-16 md:gap-24">
        <FadeIn delay={0.1} x={-80} y={0} duration={0.9} className="absolute left-[1%] top-[4%] z-0 pointer-events-none select-none sm:left-[2%] md:left-[4%]">
          <img
            src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
            alt="Moon icon"
            className="w-[120px] sm:w-[160px] md:w-[210px]"
            loading="lazy"
          />
        </FadeIn>
        <FadeIn delay={0.25} x={-80} y={0} duration={0.9} className="absolute bottom-[8%] left-[3%] z-0 pointer-events-none select-none sm:left-[6%] md:left-[10%]">
          <img
            src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
            alt="Decorative visual"
            className="w-[100px] sm:w-[140px] md:w-[180px]"
            loading="lazy"
          />
        </FadeIn>
        <FadeIn delay={0.15} x={80} y={0} duration={0.9} className="absolute right-[1%] top-[4%] z-0 pointer-events-none select-none sm:right-[2%] md:right-[4%]">
          <img
            src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
            alt="Lego icon"
            className="w-[120px] sm:w-[160px] md:w-[210px]"
            loading="lazy"
          />
        </FadeIn>
        <FadeIn delay={0.3} x={80} y={0} duration={0.9} className="absolute bottom-[8%] right-[3%] z-0 pointer-events-none select-none sm:right-[6%] md:right-[10%]">
          <img
            src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
            alt="Creative element"
            className="w-[130px] sm:w-[170px] md:w-[220px]"
            loading="lazy"
          />
        </FadeIn>

        <div className="relative z-10 flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <AnimatedText
            text={aboutText}
            className="max-w-[560px] text-center text-[clamp(1rem,2vw,1.35rem)] font-medium leading-relaxed text-[#D7E2EA]"
          />
          <FadeIn delay={0.35} y={20}>
            <ContactButton />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section id="services" className="rounded-t-[40px] bg-white px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32">
      <FadeIn delay={0} y={40} className="mb-16 flex justify-center sm:mb-20 md:mb-28">
        <h2 className="text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight text-[#0C0C0C]">
          Services
        </h2>
      </FadeIn>

      <div className="mx-auto max-w-5xl">
        {services.map((service, index) => (
          <FadeIn key={service.number} delay={index * 0.1} y={20}>
            <article className="flex gap-5 border-b border-[rgba(12,12,12,0.15)] py-8 sm:gap-8 sm:py-10 md:gap-10 md:py-12">
              <div className="shrink-0 text-[clamp(3rem,10vw,140px)] font-black leading-none text-[#0C0C0C]">
                {service.number}
              </div>
              <div className="flex flex-col gap-3 pt-1 sm:gap-4 md:pt-2">
                <h3 className="text-[clamp(1rem,2.2vw,2.1rem)] font-medium uppercase leading-none tracking-tight text-[#0C0C0C]">
                  {service.title}
                </h3>
                <p className="max-w-2xl text-[clamp(0.85rem,1.6vw,1.25rem)] font-light leading-relaxed text-[#0C0C0C]/60">
                  {service.description}
                </p>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

function ProjectCardSection({ project, index, totalCards }: { project: ProjectCard; index: number; totalCards: number }) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const targetScale = 1 - (totalCards - 1 - index) * 0.04;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  return (
    <div ref={sectionRef} className="relative h-[96vh] sm:h-[100vh] md:h-[108vh] lg:h-[112vh]">
      <motion.div
        className="sticky top-16 rounded-[32px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-3 sm:top-20 sm:rounded-[40px] sm:p-5 md:top-24 md:rounded-[52px] md:p-6"
        style={{ scale, top: `${index * 22}px`, zIndex: totalCards - index, transformOrigin: 'top center' }}
      >
        <div className="flex flex-col gap-4 border-b border-[#D7E2EA]/20 pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:gap-6">
            <div className="text-[clamp(2.6rem,8vw,110px)] font-black leading-none text-[#D7E2EA]">
              {project.number}
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium uppercase tracking-widest text-[#D7E2EA]/70">{project.category}</p>
              <h3 className="text-[clamp(1.3rem,3vw,3rem)] font-black uppercase leading-none tracking-tight text-[#D7E2EA]">
                {project.name}
              </h3>
            </div>
          </div>
          <LiveProjectButton />
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[40%_60%]">
          <div className="grid gap-3">
            <img src={project.images[0]} alt={`${project.name} preview one`} loading="lazy" className="h-[clamp(110px,13vw,180px)] w-full rounded-[32px] object-cover sm:rounded-[40px] md:rounded-[52px]" />
            <img src={project.images[1]} alt={`${project.name} preview two`} loading="lazy" className="h-[clamp(140px,18vw,260px)] w-full rounded-[32px] object-cover sm:rounded-[40px] md:rounded-[52px]" />
          </div>
          <img src={project.images[2]} alt={`${project.name} preview three`} loading="lazy" className="h-full min-h-[calc(clamp(140px,18vw,260px)+clamp(110px,13vw,180px)+0.75rem)] w-full rounded-[32px] object-cover sm:rounded-[40px] md:rounded-[52px]" />
        </div>
      </motion.div>
    </div>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] px-5 py-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 md:-mt-14 md:rounded-t-[60px] md:px-10 md:py-24">
      <FadeIn delay={0} y={40} className="mb-14 flex justify-center sm:mb-16 md:mb-20">
        <h2 className="hero-heading text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight">
          Projects
        </h2>
      </FadeIn>

      <div className="mx-auto max-w-6xl">
        {projects.map((project, index) => (
          <ProjectCardSection key={project.number} project={project} index={index} totalCards={projects.length} />
        ))}
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section id="contact" className="bg-[#0C0C0C] px-5 pb-10 pt-6 sm:px-8 md:px-10 md:pb-12 md:pt-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[40px] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(82,40,120,0.18),transparent_34%),linear-gradient(180deg,rgba(17,17,17,1)_0%,rgba(13,13,13,0.98)_60%,rgba(18,8,28,0.95)_100%)] sm:rounded-[50px] md:rounded-[60px]">
        <FadeIn delay={0} y={30} className="grid lg:grid-cols-[1.28fr_0.72fr]">
          <div className="relative overflow-hidden p-6 sm:p-10 md:p-14 lg:p-16 lg:pr-20 xl:pr-24">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(215,226,234,0.08),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(182,0,168,0.14),transparent_30%)]" />
            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs uppercase tracking-[0.4em] text-[#D7E2EA]/60 sm:text-sm">
                <Mail size={14} />
                <span>Let&apos;s collaborate</span>
              </div>
              <h2 className="hero-heading max-w-full text-[clamp(2rem,4.7vw,4.5rem)] font-black uppercase leading-[0.88] tracking-tight text-[#D7E2EA]">
                <span className="block">EDITS THAT</span>
                <span className="block">MOVE PEOPLE,</span>
                <span className="block max-w-full text-[0.92em] sm:text-[0.96em] lg:text-[0.98em]">DESIGNS THAT STICK</span>
              </h2>
              <p className="max-w-2xl text-[clamp(0.95rem,1.2vw,1.1rem)] font-light leading-relaxed text-[#D7E2EA]/72">
                Share your idea, footage, or brand goal. I will shape it into a visual experience that feels premium, performs on social, and reflects your identity.
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-black/20 px-4 py-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.35em] text-[#D7E2EA]/45">Focus</p>
                  <p className="mt-2 text-sm text-[#D7E2EA]/80">Editing and design that grow engagement.</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/20 px-4 py-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.35em] text-[#D7E2EA]/45">Response</p>
                  <p className="mt-2 text-sm text-[#D7E2EA]/80">Clear communication and project planning.</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/20 px-4 py-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.35em] text-[#D7E2EA]/45">Delivery</p>
                  <p className="mt-2 text-sm text-[#D7E2EA]/80">Fast turnaround with polished final output.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-5 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 hover:bg-white/5"
                >
                  <MoveUpRight size={14} />
                  Back to top
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-5 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 hover:bg-white/5"
                >
                  <ChevronRight size={14} />
                  View projects
                </button>
              </div>
            </div>
          </div>

          <div className="relative border-t border-white/10 bg-black/20 p-5 sm:p-6 lg:border-l lg:border-t-0 lg:p-8 xl:p-10">
            <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.035)_0%,rgba(255,255,255,0.02)_100%)] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)_inset] sm:rounded-[34px] sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-[#D7E2EA]/55">Project inquiry</p>
                  <p className="mt-2 text-sm text-[#D7E2EA]/65">Tell me your timeline and goals. I&apos;ll reply with scope and next steps.</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#D7E2EA]/45">
                  <Send size={12} />
                  Direct mail
                </span>
              </div>
              <ContactForm className="gap-4" />
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function FooterSection() {
  return (
    <footer className="bg-[#0C0C0C] px-5 pb-8 pt-4 sm:px-8 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 border-t border-white/10 pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs uppercase tracking-[0.35em] text-[#D7E2EA]/55">
            Vijay -- Video Editor & Graphic Designer
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.3em] text-[#D7E2EA]/55">
            <button type="button" onClick={() => scrollToSection('about')} className="transition-opacity hover:opacity-80">
              About
            </button>
            <button type="button" onClick={() => scrollToSection('services')} className="transition-opacity hover:opacity-80">
              Services
            </button>
            <button type="button" onClick={() => scrollToSection('projects')} className="transition-opacity hover:opacity-80">
              Projects
            </button>
            <button type="button" onClick={() => scrollToSection('contact')} className="transition-opacity hover:opacity-80">
              Contact
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#D7E2EA]/60">
            Tech by <a href="https://ascendsphere.tech" target="_blank" rel="noreferrer" className="font-bold text-white underline decoration-white/30 underline-offset-4 transition-opacity hover:opacity-80">Ascend Sphere</a>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#D7E2EA] transition-colors hover:bg-white/5">
              <Instagram size={16} />
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#D7E2EA] transition-colors hover:bg-white/5">
              <Linkedin size={16} />
            </a>
            <a href="https://www.behance.net/" target="_blank" rel="noreferrer" aria-label="Behance" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#D7E2EA] transition-colors hover:bg-white/5">
              <BehanceIcon />
            </a>
            <a href="https://linktr.ee/" target="_blank" rel="noreferrer" aria-label="Linktree" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#D7E2EA] transition-colors hover:bg-white/5">
              <ExternalLink size={16} />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#D7E2EA] transition-colors hover:bg-white/5">
              <Youtube size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <main className="overflow-x-clip bg-[#0C0C0C] text-white">
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
      <CTASection />
      <FooterSection />
    </main>
  );
}
