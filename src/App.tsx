import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Clock3, Heart, Mail, ShieldCheck, Smartphone, Sparkles, Brush, Palette,
  Eye, BookOpen, GraduationCap, Home, Lock, Star,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { PaymentConfirmationPage } from './components/PaymentConfirmationPage.tsx';
import { SafeImage } from './components/SafeImage.tsx';
import { WhatsAppContact } from './components/WhatsAppContact.tsx';
import { DEFAULT_SITE_CONFIG } from './lib/defaultConfig.ts';
import { initMetaPixel, trackInitiateCheckout, trackViewContent } from './lib/metaPixel.ts';
import type { SiteConfig } from './types/config.ts';

const faqs = [
  {
    q: 'O que é o produto Aprenda Maquilhagem do Básico ao Avançado?',
    a: 'É uma formação digital de maquilhagem com mais de 15 aulas gravadas, pensada para ajudar a aprender a maquilhar-se do básico ao avançado.',
  },
  {
    q: 'Para quem é indicado?',
    a: 'Para quem quer aprender maquilhagem desde o início ou aperfeiçoar as suas técnicas, com uma formação organizada do básico ao avançado.',
  },
  {
    q: 'Como funcionam as aulas?',
    a: 'As aulas são gravadas e podem ser assistidas ao seu ritmo, sem sair de casa. Consulte as instruções de acesso disponibilizadas na compra.',
  },
  {
    q: 'Preciso de experiência prévia?',
    a: 'Não. A formação foi pensada para acompanhar desde o básico até às técnicas avançadas.',
  },
  {
    q: 'Posso assistir às aulas mais do que uma vez?',
    a: 'As condições de acesso e visualização das aulas seguem as regras da plataforma de distribuição apresentadas no momento da compra.',
  },
  {
    q: 'Como recebo o acesso ao curso?',
    a: 'Depois da confirmação do pagamento, recebe no e-mail as instruções para aceder às aulas.',
  },
  {
    q: 'Existe garantia?',
    a: 'Sim. O produto conta com uma garantia de satisfação de 7 dias.',
  },
  {
    q: 'Como posso comprar?',
    a: 'Clique num dos botões de compra e siga as instruções apresentadas pela plataforma de pagamento.',
  },
];

const problemCards = [
  { icon: BookOpen, title: 'Falta de orientação', text: 'Ver tutoriais soltos sem saber por onde começar nem qual é a ordem certa para aprender.' },
  { icon: Eye, title: 'Medo de errar', text: 'Sentir que a maquilhagem nunca fica como deseja e não saber o que pode melhorar.' },
  { icon: Clock3, title: 'Falta de tempo', text: 'Não ter disponibilidade para frequentar formações presenciais ou sair de casa.' },
  { icon: Heart, title: 'Insegurança', text: 'Querer sentir-se mais confiante e descobrir formas de realçar a sua beleza natural.' },
];

const illustrativeTopics = [
  { icon: Brush, title: 'Fundamentos da maquilhagem', text: 'Uma referência visual para apresentar os primeiros passos.' },
  { icon: Sparkles, title: 'Preparação da pele', text: 'Imagem ilustrativa de cuidados e preparação antes da maquilhagem.' },
  { icon: Palette, title: 'Cores e acabamento', text: 'Inspiração visual para explorar combinações e acabamentos.' },
  { icon: Eye, title: 'Olhos e sobrancelhas', text: 'Categoria ilustrativa do universo da maquilhagem.' },
  { icon: Heart, title: 'Contorno e iluminação', text: 'Referência visual de técnicas de realce facial.' },
  { icon: Star, title: 'Lábios e looks', text: 'Inspiração visual para diferentes estilos de maquilhagem.' },
];

export default function App() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const offerRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);

  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isAdminRoute = pathname.startsWith('/admin');
  const isConfirmationRoute = pathname.startsWith('/confirmacao') || pathname.startsWith('/obrigado');

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return res.json();
      })
      .then((data: SiteConfig | null) => {
        if (active && data && typeof data.courseName === 'string') setConfig(data);
      })
      .catch(() => {
        // A configuração local continua disponível se a API não estiver publicada.
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (config.metaPixelId) initMetaPixel(config.metaPixelId);
  }, [config.metaPixelId]);

  useEffect(() => {
    if (isAdminRoute || isConfirmationRoute || !config.metaPixelId) return;
    const target = offerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        trackViewContent(config.courseName, config.priceNumeric, config.currencyCode);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [isAdminRoute, isConfirmationRoute, config.metaPixelId, config.courseName, config.priceNumeric, config.currencyCode]);

  if (isAdminRoute) return <AdminPanel initialConfig={config} onConfigSaved={setConfig} />;
  if (isConfirmationRoute) return <PaymentConfirmationPage config={config} />;

  const checkoutClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!config.checkoutUrl) {
      event.preventDefault();
      setCheckoutNotice(true);
      return;
    }
    trackInitiateCheckout(config.courseName, config.priceNumeric, config.currencyCode);
  };

  const scrollToOffer = () => offerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const moveGallery = (direction: number) => {
    galleryRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  };

  const checkoutButton = (label: string, className = '') => (
    <a
      href={config.checkoutUrl || '#oferta'}
      target={config.checkoutUrl ? '_blank' : undefined}
      rel={config.checkoutUrl ? 'noopener noreferrer' : undefined}
      onClick={checkoutClick}
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#8E4A52] px-7 py-4 text-center text-sm font-bold tracking-wide text-white shadow-lg shadow-[#8E4A52]/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#713840] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8E4A52] ${className}`}
    >
      {label}<ArrowRight className="h-5 w-5" />
    </a>
  );

  return (
    <div id="topo" className="min-h-screen overflow-x-hidden bg-[#FFF6F0] text-[#2B2226]">
      <div className="bg-[#F5D6CE] px-4 py-2.5 text-center text-xs font-semibold tracking-wide text-[#4A3033] sm:text-sm">
        <span className="mr-2" aria-hidden="true">✦</span>
        Descubra como aprender a maquilhar-se do básico ao avançado, sem sair de casa!
      </div>
      <Header courseName={config.courseName} logoUrl={config.logoUrl} />

      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#FFF6F0] via-[#FBF3EC] to-[#F5D6CE] py-12 sm:py-16 lg:py-20">
          <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full border border-[#D4AF7A]/40" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#D8B4B0]/20 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF7A]/70 bg-white/70 px-4 py-2 text-[10px] font-bold tracking-[0.18em] text-[#8E4A52] sm:text-xs">
                <Sparkles className="h-4 w-4" /> APRENDA NO SEU RITMO, EM CASA
              </span>
              <h1 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.04] tracking-tight text-[#2B2226] sm:text-5xl lg:text-6xl">
                Aprenda Maquilhagem do <span className="italic text-[#8E4A52]">Básico ao Avançado</span> com <span className="text-[#C98B75]">+15 Aulas Gravadas</span>!
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6B5A5F] sm:text-lg">
                Com mais de 15 aulas gravadas, prontas para assistir e aprender a fazer maquiagem sem sair de casa.
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B5A5F] sm:text-base">
                Chega de depender de tutoriais soltos. Descubra uma formação que a acompanha do primeiro passo às técnicas avançadas, no seu ritmo e no conforto da sua casa.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-[#514247]">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-[#8E4A52]" /> Mais de 15 aulas gravadas</span>
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-[#8E4A52]" /> Do básico ao avançado</span>
                <span className="inline-flex items-center gap-2"><Home className="h-5 w-5 text-[#8E4A52]" /> Aprenda sem sair de casa</span>
              </div>
              <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                {checkoutButton('QUERO APRENDER MAQUILHAGEM')}
                <span className="text-xs leading-relaxed text-[#78676B]">Formação digital para elevar a sua técnica e autoestima.</span>
              </div>
              {checkoutNotice && <p className="mt-3 rounded-xl border border-[#C98B75]/40 bg-white p-3 text-sm text-[#8E4A52]">O checkout ainda não está configurado. Entre em contacto para receber ajuda.</p>}
              <div className="mt-6 flex items-center gap-3 border-t border-[#D8B4B0]/60 pt-5 text-xs text-[#6B5A5F]">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#8E4A52]"><Mail className="h-4 w-4" /></span>
                Após a confirmação do pagamento, recebe por e-mail as instruções de acesso.
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-[#D8B4B0]/40" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-3 shadow-2xl shadow-[#8E4A52]/15">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#F5D6CE]">
                  <SafeImage src={config.heroImageUrl || config.courseImageUrl} alt="Imagem ilustrativa de maquilhagem para a formação" className="h-full w-full object-cover" loading="eager" priority="high" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B2226]/90 via-[#2B2226]/35 to-transparent p-6 pt-20 text-white">
                    <p className="font-display text-3xl font-semibold leading-tight">APRENDA MAQUILHAGEM</p>
                    <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-[#F5D6CE]">DO BÁSICO AO AVANÇADO</p>
                    <div className="mt-4 inline-flex rounded-full border border-white/50 bg-white/15 px-3 py-1.5 text-xs backdrop-blur">+15 aulas gravadas</div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-2 hidden w-40 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl sm:block">
                <div className="aspect-[4/3]"><SafeImage src={config.courseImageUrl || config.heroImageUrl} alt="Imagem ilustrativa de uma aula de maquilhagem" className="h-full w-full object-cover" /></div>
                <p className="px-2 py-2 text-center text-[10px] font-bold tracking-wide text-[#8E4A52]">FORMAÇÃO ONLINE</p>
              </div>
              <div className="absolute -right-2 top-8 rounded-2xl border border-[#D4AF7A]/70 bg-[#FFF6F0]/95 px-4 py-3 text-center shadow-lg sm:-right-5">
                <p className="font-display text-3xl font-semibold text-[#8E4A52]">15+</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#6B5A5F]">aulas gravadas</p>
              </div>
              <p className="mt-8 text-center text-[10px] text-[#8A777C]">Imagem de apresentação ilustrativa da formação.</p>
            </div>
          </div>
        </section>

        {/* PROBLEMA */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">Nós compreendemos</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">Aprender maquilhagem não precisa de ser complicado nem intimidante!</h2>
              <p className="mt-4 text-sm leading-relaxed text-[#6B5A5F] sm:text-base">Sem orientação clara, é fácil sentir-se perdida entre tantas técnicas, produtos e tutoriais soltos.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {problemCards.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-3xl border border-[#F0E1DA] bg-[#FFF6F0] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5D6CE] text-[#8E4A52]"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5A5F]">{text}</p>
                </article>
              ))}
            </div>
            <p className="mx-auto mt-9 max-w-3xl text-center font-display text-xl italic leading-relaxed text-[#8E4A52] sm:text-2xl">Imagine ter uma formação organizada, do básico ao avançado, que pode acompanhar ao seu ritmo e consultar conforme as condições de acesso.</p>
          </div>
        </section>

        {/* SOLUÇÃO */}
        <section className="bg-[#FBF3EC] py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-[2rem] border-8 border-white shadow-xl">
              <div className="aspect-[5/4]"><SafeImage src={config.courseImageUrl || config.heroImageUrl} alt="Imagem ilustrativa da formação de maquilhagem" className="h-full w-full object-cover" /></div>
              <div className="absolute bottom-4 left-4 rounded-xl bg-[#FFF6F0]/95 px-4 py-3 shadow-lg">
                <p className="font-display text-xl font-semibold text-[#8E4A52]">Aprenda com calma</p>
                <p className="text-xs text-[#6B5A5F]">No conforto da sua casa</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">A sua formação</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">Conheça uma forma mais prática e elegante de aprender maquilhagem!</h2>
              <p className="mt-5 text-base leading-relaxed text-[#6B5A5F]">Com <strong className="text-[#2B2226]">Aprenda Maquilhagem do Básico ao Avançado</strong>, terá acesso a mais de 15 aulas gravadas para aprender no seu ritmo, sem sair de casa.</p>
              <div className="mt-7 space-y-5">
                {[
                  ['APRENDA NO SEU RITMO', 'Assista às aulas quando for conveniente, respeitando o seu tempo e a sua rotina.'],
                  ['EVOLUA COM ESTRUTURA', 'Uma formação apresentada do básico ao avançado, para acompanhar a sua evolução.'],
                  ['REALCE A SUA BELEZA', 'Explore a maquilhagem como uma forma de expressão, cuidado e confiança.'],
                ].map(([title, text]) => <div key={title} className="flex gap-4"><span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8CDB8] text-[#8E4A52]"><Check className="h-4 w-4" /></span><div><h3 className="text-sm font-bold tracking-wide text-[#8E4A52]">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#6B5A5F]">{text}</p></div></div>)}
              </div>
              <button type="button" onClick={scrollToOffer} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#8E4A52] px-6 py-3 text-sm font-bold text-[#8E4A52] transition hover:bg-[#8E4A52] hover:text-white">QUERO COMEÇAR A APRENDER <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

        {/* GALERIA ILUSTRATIVA */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">Inspiração visual</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Explore o universo da maquilhagem!</h2><p className="mt-3 text-sm leading-relaxed text-[#6B5A5F]">Uma galeria de referências visuais. As imagens não representam necessariamente aulas ou módulos específicos do curso.</p></div>
              <div className="flex gap-2"><button type="button" onClick={() => moveGallery(-1)} aria-label="Ver imagens anteriores" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8CDB8] text-[#8E4A52] transition hover:bg-[#F5D6CE]"><ChevronLeft className="h-5 w-5" /></button><button type="button" onClick={() => moveGallery(1)} aria-label="Ver próximas imagens" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8CDB8] text-[#8E4A52] transition hover:bg-[#F5D6CE]"><ChevronRight className="h-5 w-5" /></button></div>
            </div>
            <div ref={galleryRef} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-5 [scrollbar-width:thin]">
              {config.galleryImages.length > 0 ? config.galleryImages.map((img) => (
                <article key={img.id} className="w-[78vw] max-w-[330px] shrink-0 snap-start overflow-hidden rounded-3xl border border-[#F0E1DA] bg-[#FFF6F0] shadow-sm">
                  <div className="aspect-[4/5] overflow-hidden bg-[#F5D6CE]"><SafeImage src={img.url} alt={img.caption || 'Referência visual de maquilhagem'} className="h-full w-full object-cover transition duration-500 hover:scale-105" /></div>
                  <div className="p-5"><p className="font-display text-xl font-semibold text-[#2B2226]">{img.caption || 'Inspiração de maquilhagem'}</p><p className="mt-2 text-xs leading-relaxed text-[#8A777C]">Referência visual ilustrativa — não identifica uma aula específica.</p></div>
                </article>
              )) : illustrativeTopics.slice(0, 4).map(({ icon: Icon, title, text }) => <article key={title} className="w-[78vw] max-w-[300px] shrink-0 rounded-3xl border border-[#F0E1DA] bg-[#FFF6F0] p-7"><Icon className="h-8 w-8 text-[#8E4A52]" /><h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm text-[#6B5A5F]">{text}</p></article>)}
            </div>
          </div>
        </section>

        {/* TEMAS ILUSTRATIVOS */}
        <section className="bg-[#F5D6CE]/40 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-3xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8E4A52]">Possibilidades de aprendizagem</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Um percurso para descobrir o universo da maquilhagem!</h2><p className="mt-3 text-sm text-[#6B5A5F]">Os temas abaixo são exemplos ilustrativos do universo da maquilhagem e não uma lista confirmada dos módulos incluídos.</p></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{illustrativeTopics.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-white bg-white/85 p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5D6CE] text-[#8E4A52]"><Icon className="h-5 w-5" /></span><h3 className="mt-4 font-display text-xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#6B5A5F]">{text}</p></article>)}</div>
          </div>
        </section>

        {/* O QUE RECEBE */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-9 px-4 sm:px-6 md:grid-cols-[0.9fr_1.1fr]">
            <div className="mx-auto w-full max-w-sm rounded-[2rem] bg-gradient-to-br from-[#8E4A52] via-[#C98B75] to-[#D4AF7A] p-3 shadow-2xl"><div className="flex min-h-[390px] flex-col justify-between rounded-[1.5rem] border border-white/50 bg-[#FFF6F0] p-7 text-center"><Sparkles className="mx-auto h-8 w-8 text-[#8E4A52]" /><div><p className="text-[10px] font-bold tracking-[0.25em] text-[#8E4A52]">FORMAÇÃO DIGITAL</p><h3 className="mt-5 font-display text-4xl font-semibold leading-tight">APRENDA MAQUILHAGEM</h3><p className="mt-2 text-xs font-bold tracking-[0.18em] text-[#C98B75]">DO BÁSICO AO AVANÇADO</p></div><div className="rounded-xl bg-[#F5D6CE] px-4 py-3 text-sm font-semibold text-[#713840]">MAIS DE 15 AULAS GRAVADAS</div></div></div>
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">O que recebe</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Tudo o que precisa para começar a aprender!</h2><p className="mt-4 text-sm leading-relaxed text-[#6B5A5F]">Ao adquirir o produto, recebe uma formação digital de maquilhagem com mais de 15 aulas gravadas, para aprender do básico ao avançado no conforto da sua casa.</p><ul className="mt-6 space-y-4">{['Mais de 15 aulas gravadas','Formação apresentada do básico ao avançado','Aulas para assistir sem sair de casa','Acesso digital conforme as condições apresentadas na compra'].map((item) => <li key={item} className="flex gap-3 text-sm text-[#514247]"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#8E4A52]" />{item}</li>)}</ul><p className="mt-6 text-xs leading-relaxed text-[#8A777C]">A imagem da capa é uma representação gráfica ilustrativa do produto.</p></div>
          </div>
        </section>

        {/* BÓNUS OMITIDOS: não existem bónus confirmados para apresentar. */}

        {/* PARA QUEM É */}
        <section className="bg-[#FBF3EC] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6"><div className="mx-auto mb-10 max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">Feito para diferentes momentos</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Pensado para quem quer elevar a sua maquilhagem!</h2></div>
            <div className="grid gap-5 md:grid-cols-3">{[
              { icon: GraduationCap, title: 'Para iniciantes', text: 'Aprenda desde o primeiro passo, com uma formação apresentada do básico às técnicas avançadas.' },
              { icon: Brush, title: 'Para quem já se maquilha', text: 'Descubra novas referências e procure aperfeiçoar a sua forma de se maquilhar.' },
              { icon: Home, title: 'Para quem quer aprender em casa', text: 'Acompanhe as aulas no seu ritmo, sem precisar de sair de casa.' },
            ].map(({ icon: Icon, title, text }) => <article key={title} className="rounded-3xl border border-[#E8CDB8] bg-white p-7 shadow-sm"><Icon className="h-7 w-7 text-[#8E4A52]" /><h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#6B5A5F]">{text}</p></article>)}</div>
          </div>
        </section>

        {/* DEPOIMENTOS SEM FALSAS PROVAS SOCIAIS */}
        <section className="bg-white py-14 sm:py-16"><div className="mx-auto max-w-3xl px-4 text-center sm:px-6"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5D6CE] text-[#8E4A52]"><Heart className="h-5 w-5" /></span><h2 className="mt-4 font-display text-3xl font-semibold">Experiências que merecem ser partilhadas!</h2><p className="mt-3 text-sm leading-relaxed text-[#6B5A5F]">Em breve, partilharemos aqui as experiências de quem já está a aprender com as nossas aulas.</p></div></section>

        {/* OFERTA */}
        <div ref={offerRef} id="oferta" className="scroll-mt-24 bg-gradient-to-br from-[#F5D6CE] via-[#FBF3EC] to-[#E8CDB8] py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mx-auto mb-9 max-w-3xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8E4A52]">A sua próxima etapa começa aqui</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-5xl">Está na hora de elevar a sua maquilhagem!</h2><p className="mt-4 text-sm leading-relaxed text-[#6B5A5F] sm:text-base">Tenha acesso a uma formação com mais de 15 aulas gravadas e descubra como aprender no seu ritmo, sem sair de casa.</p></div>
            <div className="grid overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl md:grid-cols-2">
              <div className="flex flex-col justify-center bg-[#8E4A52] p-8 text-white sm:p-10"><span className="text-xs font-bold tracking-[0.2em] text-[#F5D6CE]">FORMAÇÃO DIGITAL</span><h3 className="mt-4 font-display text-3xl font-semibold leading-tight">APRENDA MAQUILHAGEM DO BÁSICO AO AVANÇADO</h3><p className="mt-4 text-sm leading-relaxed text-white/85">Mais de 15 aulas gravadas, prontas para assistir e aprender sem sair de casa.</p><div className="mt-7 space-y-3">{['Mais de 15 aulas gravadas','Do básico ao avançado','Aprendizagem no seu próprio ritmo'].map((item) => <p key={item} className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#E8CDB8]" />{item}</p>)}</div><div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4"><p className="text-xs text-white/80">Uma formação para acompanhar no conforto da sua casa.</p></div></div>
              <div className="flex flex-col items-center justify-center p-8 text-center sm:p-10"><div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FBF3EC] text-[#8E4A52]"><Sparkles className="h-7 w-7" /></div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8E4A52]">Valor da formação</p>{config.comparePriceText && <p className="mt-3 text-sm text-[#8A777C]">Preço anterior: <span className="line-through">{config.comparePriceText}</span></p>}<p className="mt-1 font-display text-5xl font-semibold tracking-tight text-[#2B2226]">{config.priceText}</p><p className="mt-2 text-xs text-[#8A777C]">Preço apresentado na configuração atual da oferta.</p><div className="mt-7 w-full">{checkoutButton('QUERO ADQUIRIR AGORA', 'w-full')}</div>{checkoutNotice && <p className="mt-3 rounded-xl bg-[#FBF3EC] p-3 text-xs text-[#8E4A52]">O checkout não está configurado neste momento. Contacte-nos para obter assistência.</p>}<p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#6B5A5F]"><Lock className="h-4 w-4 text-[#8E4A52]" /> Pagamento através da plataforma configurada.</p></div>
            </div>
          </div>
        </div>

        {/* GARANTIA */}
        <section className="bg-white py-14 sm:py-16"><div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:flex-row sm:text-left sm:px-6"><div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-4 border-[#D4AF7A] bg-[#FBF3EC] text-[#8E4A52]"><ShieldCheck className="absolute right-1 top-1 h-7 w-7" /><span className="font-display text-6xl font-semibold">7</span><span className="absolute bottom-6 text-[9px] font-bold uppercase tracking-widest">dias</span></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">Compre com tranquilidade</p><h2 className="mt-2 font-display text-3xl font-semibold">Experimente com tranquilidade!</h2><p className="mt-3 text-sm leading-relaxed text-[#6B5A5F]">A oferta conta com uma garantia de satisfação de 7 dias. Consulte os termos aplicáveis junto da plataforma de pagamento.</p></div></div></section>

        {/* FAQ */}
        <section id="duvidas" className="bg-[#FBF3EC] py-16 sm:py-20"><div className="mx-auto max-w-3xl px-4 sm:px-6"><div className="mb-9 text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C98B75]">Ajudamos a esclarecer</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Tem alguma dúvida? Estamos aqui para ajudar!</h2></div><div className="space-y-3">{faqs.map((item, index) => { const isOpen = openFaq === index; return <article key={item.q} className="overflow-hidden rounded-2xl border border-[#E8CDB8] bg-white"><button type="button" onClick={() => setOpenFaq(isOpen ? null : index)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-[#FFF6F0] sm:px-6"><span className="text-sm font-semibold text-[#2B2226] sm:text-base">{item.q}</span><ChevronDown className={`h-5 w-5 shrink-0 text-[#8E4A52] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} /></button>{isOpen && <div className="border-t border-[#F0E1DA] px-5 pb-5 pt-4 text-sm leading-relaxed text-[#6B5A5F] sm:px-6">{item.a}</div>}</article>; })}</div></div></section>

        {/* CTA FINAL */}
        <section className="relative isolate overflow-hidden bg-[#8E4A52] py-16 text-center text-white sm:py-20"><div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full border border-white/15" /><div className="relative mx-auto max-w-3xl px-4 sm:px-6"><Sparkles className="mx-auto h-8 w-8 text-[#E8CDB8]" /><h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-5xl">Menos insegurança. Mais técnica, beleza e autoestima!</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">Descubra uma formação organizada, do básico ao avançado, e aprenda a maquilhar-se no seu ritmo, sem sair de casa.</p><div className="mt-8 flex justify-center">{checkoutButton('QUERO APRENDER MAQUILHAGEM AGORA', 'bg-[#D4AF7A] text-[#2B2226] shadow-none hover:bg-[#E8CDB8]')}</div><p className="mt-4 text-xs text-white/75">Comece hoje a transformar a sua rotina de beleza.</p></div></section>
      </main>

      <footer id="contacto" className="bg-[#2B2226] px-4 py-12 text-[#FBF3EC] sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2">
          <div><h2 className="font-display text-2xl font-semibold">APRENDA MAQUILHAGEM DO BÁSICO AO AVANÇADO</h2><p className="mt-3 max-w-md text-sm leading-relaxed text-white/65">Formação digital para aprender maquilhagem com estrutura, elegância e praticidade.</p></div>
          <div className="sm:text-right"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF7A]">Informações</p><a href={`mailto:${config.supportEmail}`} className="mt-3 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"><Mail className="h-4 w-4" />{config.supportEmail}</a><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/60 sm:justify-end"><a href="#politica-privacidade" className="hover:text-white">Política de privacidade</a><a href="#termos-condicoes" className="hover:text-white">Termos e condições</a><a href="#politica-reembolso" className="hover:text-white">Política de reembolso</a></div></div>
        </div>
        <div className="mx-auto mt-9 max-w-6xl border-t border-white/15 pt-5 text-center text-xs text-white/50">© 2026 — Todos os direitos reservados.</div>
      </footer>
      <WhatsAppContact />
    </div>
  );
}
