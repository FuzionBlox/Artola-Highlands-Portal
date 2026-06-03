import React, { useEffect, useRef } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import { MapPin, Sun, TreePine, Droplets, ArrowRight, ShieldCheck, Landmark, Plane, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const queryClient = new QueryClient();

const img = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const RevealText = ({ text, className = "" }: { text: string, className?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });
  
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "100%" }}
        animate={isInView ? { y: 0 } : { y: "100%" }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
        {text}
      </motion.div>
    </div>
  );
};

function HeroSection() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 400]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <section className="relative h-[100svh] w-full overflow-hidden bg-black flex items-center justify-center">
      <motion.div style={{ y, opacity }} className="absolute inset-0 w-full h-full">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <img 
          src={img("images/aerial-view.png")} 
          alt="Artola Highlands Aerial View" 
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      <div className="relative z-20 text-center px-6 max-w-5xl mx-auto flex flex-col items-center">
        <motion.p 
          initial={{ opacity: 0, tracking: "0em" }}
          animate={{ opacity: 1, tracking: "0.2em" }}
          transition={{ duration: 1.5, delay: 0.2 }}
          className="text-white/80 uppercase text-sm md:text-base font-sans tracking-widest mb-6"
        >
          Guanacaste, Costa Rica
        </motion.p>
        <div className="overflow-hidden mb-8">
          <motion.h1 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: [0.21, 0.47, 0.32, 0.98], delay: 0.4 }}
            className="text-5xl md:text-7xl lg:text-8xl font-serif text-white leading-tight"
          >
            Artola Highlands
          </motion.h1>
        </div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="text-lg md:text-2xl text-white/90 font-light max-w-2xl font-serif"
        >
          A rare collection of 100 sprawling estates where the lush tropics meet the Pacific horizon.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-12"
        >
          <Button 
            size="lg" 
            className="bg-white text-black hover:bg-white/90 text-lg px-8 py-6 rounded-none font-serif transition-transform hover:scale-105"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            data-testid="button-hero-cta"
          >
            Discover the Land
          </Button>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 text-white/60 animate-bounce"
      >
        <p className="text-xs uppercase tracking-widest font-sans mb-2">Scroll</p>
        <div className="w-[1px] h-12 bg-white/40 mx-auto" />
      </motion.div>
    </section>
  );
}

function TheVisionSection() {
  return (
    <section className="py-32 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <FadeIn>
              <h2 className="text-primary text-sm uppercase tracking-widest font-bold mb-6 font-sans">The Vision</h2>
              <h3 className="text-4xl md:text-5xl font-serif text-foreground leading-tight mb-8">
                Space to Breathe.<br/>Room to Dream.
              </h3>
              <p className="text-lg text-muted-foreground font-sans leading-relaxed mb-6">
                Artola Highlands is not a resort—it is a canvas. A place where discerning individuals come to build their forever home or a visionary investment property. 
              </p>
              <p className="text-lg text-muted-foreground font-sans leading-relaxed mb-8">
                Surrounded by Guanacaste's dry-tropical forests and golden Pacific sunsets, this is the authentic Costa Rican lifestyle. Laid-back, pure, and grounded in nature, yet meticulously planned for modern living.
              </p>
              
              <div className="grid grid-cols-2 gap-8 mt-12">
                <div>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                    <Sun size={24} />
                  </div>
                  <h4 className="font-serif text-xl mb-2">Pura Vida</h4>
                  <p className="text-muted-foreground text-sm">A climate and lifestyle celebrated globally.</p>
                </div>
                <div>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                    <TreePine size={24} />
                  </div>
                  <h4 className="font-serif text-xl mb-2">Preserved Beauty</h4>
                  <p className="text-muted-foreground text-sm">Harmonious integration with the natural landscape.</p>
                </div>
              </div>
            </FadeIn>
          </div>
          
          <div className="order-1 lg:order-2 relative pb-16 md:pb-0">
            <FadeIn delay={0.2} className="relative aspect-[4/3] overflow-hidden rounded-sm shadow-2xl">
              <img 
                src={img("images/dream-home.png")} 
                alt="Estate vision at Artola Highlands — architectural rendering with mountain backdrop" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.15)] pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                <p className="text-white/90 text-sm font-sans tracking-wider uppercase">Two lots · 2.5 acres · One family's vision</p>
              </div>
            </FadeIn>
            <FadeIn delay={0.4} className="absolute -bottom-8 -right-4 md:-right-8 w-1/2 aspect-video border-4 border-background rounded-sm overflow-hidden shadow-xl hidden md:block">
              <img 
                src={img("images/aerial-view.png")} 
                alt="Aerial view of Guanacaste highlands" 
                className="w-full h-full object-cover"
              />
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}

function TheLandSection() {
  const { scrollYProgress } = useScroll();
  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1.05]);

  return (
    <section className="py-32 px-6 bg-card relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <FadeIn>
            <h2 className="text-primary text-sm uppercase tracking-widest font-bold mb-4 font-sans">The Land</h2>
            <h3 className="text-4xl md:text-5xl font-serif text-foreground mb-6">Unprecedented Scale</h3>
            <p className="text-lg text-muted-foreground font-sans">
              Unlike typical coastal developments that squeeze homes together, Artola Highlands offers true estates. One hundred carefully surveyed lots, each providing exceptional privacy and space.
            </p>
          </FadeIn>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <FadeIn>
              <div className="relative rounded-sm overflow-hidden shadow-2xl bg-muted">
                <motion.img 
                  style={{ scale }}
                  src={img("images/satellite-view.png")} 
                  alt="Satellite view of Artola Highlands" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 pointer-events-none rounded-sm" />
              </div>
            </FadeIn>
          </div>
          
          <div className="lg:col-span-5 space-y-12">
            <FadeIn delay={0.1}>
              <div className="border-l-2 border-primary pl-6">
                <h4 className="text-5xl font-serif text-foreground mb-2">1.25</h4>
                <p className="text-primary font-bold uppercase tracking-wider text-sm mb-2">Acres Per Lot</p>
                <p className="text-muted-foreground font-sans">Exactly 5,000 square meters of prime real estate. Enough space for a sprawling main residence, guest house, pool, and lush gardens.</p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.2}>
              <div className="border-l-2 border-secondary pl-6">
                <h4 className="text-5xl font-serif text-foreground mb-2">100</h4>
                <p className="text-secondary font-bold uppercase tracking-wider text-sm mb-2">Total Parcels</p>
                <p className="text-muted-foreground font-sans">A limited collection forming an exclusive, low-density community that respects the natural topography.</p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.3}>
              <div className="border-l-2 border-accent pl-6">
                <h4 className="text-5xl font-serif text-foreground mb-2">100%</h4>
                <p className="text-accent font-bold uppercase tracking-wider text-sm mb-2">Ready to Build</p>
                <p className="text-muted-foreground font-sans">Clear lot boundaries, internal access roads established, and infrastructure planning in place.</p>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}

function LocationSection() {
  return (
    <section className="py-32 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <FadeIn className="aspect-square md:aspect-[4/3] rounded-sm overflow-hidden shadow-xl">
              <img 
                src={img("images/playas-del-coco.png")} 
                alt="Playas del Coco" 
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
              />
            </FadeIn>
          </div>
          
          <div>
            <FadeIn>
              <h2 className="text-primary text-sm uppercase tracking-widest font-bold mb-6 font-sans">Location</h2>
              <h3 className="text-4xl md:text-5xl font-serif text-foreground leading-tight mb-8">
                Serenity Above,<br/>Vibrancy Below.
              </h3>
              <p className="text-lg text-muted-foreground font-sans leading-relaxed mb-8">
                Enjoy the absolute tranquility of the highlands with the vibrant coastal energy just minutes away. You are completely removed from the noise, yet remarkably connected to everything you need.
              </p>
              
              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <div className="mt-1 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0 text-accent">
                    <Droplets size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground font-sans">10 Minutes to Playas del Coco</h4>
                    <p className="text-muted-foreground text-sm mt-1">One of Guanacaste's most beloved beach towns. Pristine beaches, a bustling marina, fine dining, and vibrant nightlife.</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="mt-1 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0 text-accent">
                    <Plane size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground font-sans">45 Minutes to Liberia International (LIR)</h4>
                    <p className="text-muted-foreground text-sm mt-1">Direct flights to major hubs in the US, Canada, and Europe make arriving at your estate effortless.</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="mt-1 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0 text-accent">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground font-sans">Minutes to Sardinal</h4>
                    <p className="text-muted-foreground text-sm mt-1">A charming local town providing essential services, fresh markets, and authentic culture.</p>
                  </div>
                </li>
              </ul>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}

function LifestyleSection() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [-100, 100]);

  return (
    <section className="relative py-40 overflow-hidden bg-primary/95 text-primary-foreground">
      <div className="absolute inset-0 opacity-20 mix-blend-overlay">
        <img 
          src={img("images/peaceful-lot.png")} 
          alt="Texture" 
          className="w-full h-full object-cover grayscale"
        />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-5">
            <FadeIn>
              <h2 className="text-secondary text-sm uppercase tracking-widest font-bold mb-6 font-sans">The Future</h2>
              <h3 className="text-4xl md:text-6xl font-serif leading-tight mb-8">
                Build Your<br/>Legacy.
              </h3>
              <p className="text-lg text-primary-foreground/80 font-sans leading-relaxed mb-8">
                Whether you envision a sleek modern architectural masterpiece or a sprawling traditional hacienda, Artola Highlands provides the foundation. 
              </p>
              <Button 
                variant="outline" 
                className="border-white text-black bg-white hover:bg-white/90 rounded-none px-8 font-serif"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-lifestyle-cta"
              >
                Inquire About Lots
              </Button>
            </FadeIn>
          </div>
          
          <div className="lg:col-span-7 relative">
            <motion.div style={{ y }} className="relative z-20 grid grid-cols-2 gap-4">
              <div className="col-span-2 overflow-hidden rounded-sm shadow-2xl">
                <img 
                  src={img("images/playas-del-coco.png")} 
                  alt="Coastal landscape near Artola Highlands" 
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-sm shadow-lg aspect-video">
                <img 
                  src={img("images/dream-home.png")} 
                  alt="Architectural vision" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-sm shadow-lg aspect-video">
                <img 
                  src={img("images/peaceful-lot.png")} 
                  alt="Tropical lot" 
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
            <div className="absolute -inset-4 border border-white/20 z-10 translate-x-8 translate-y-8 pointer-events-none hidden md:block" />
          </div>
        </div>
      </div>
    </section>
  );
}

function InfrastructureSection() {
  return (
    <section className="py-32 px-6 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <FadeIn>
            <h2 className="text-primary text-sm uppercase tracking-widest font-bold mb-4 font-sans">The Foundation</h2>
            <h3 className="text-4xl md:text-5xl font-serif text-foreground mb-6">A Planned Community</h3>
            <p className="text-lg text-muted-foreground font-sans">
              We have laid the groundwork so you can focus on building your dream. From the moment you arrive at the imposing front gate, you enter a thoughtfully designed environment.
            </p>
          </FadeIn>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FadeIn className="group overflow-hidden rounded-sm relative aspect-[16/9]">
            <img 
              src={img("images/aerial-view.png")} 
              alt="Artola Highlands community aerial view" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
              <div>
                <h4 className="text-white font-serif text-2xl mb-2">Grand Entrance</h4>
                <p className="text-white/80 text-sm font-sans">Impressive architecture welcoming you home.</p>
              </div>
            </div>
          </FadeIn>
          
          <FadeIn delay={0.2} className="group overflow-hidden rounded-sm relative aspect-[16/9]">
            <img 
              src={img("images/satellite-view.png")} 
              alt="Artola Highlands community layout" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
              <div>
                <h4 className="text-white font-serif text-2xl mb-2">Secure & Private</h4>
                <p className="text-white/80 text-sm font-sans">Designed for peace of mind and exclusivity.</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

function InvestmentSection() {
  return (
    <section className="py-32 px-6 bg-background">
      <div className="max-w-5xl mx-auto">
        <FadeIn>
          <div className="bg-primary text-primary-foreground p-12 md:p-16 rounded-sm shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Landmark size={120} />
            </div>
            
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-secondary text-sm uppercase tracking-widest font-bold mb-4 font-sans">The Opportunity</h2>
              <h3 className="text-3xl md:text-4xl font-serif mb-6">Investment-Grade Real Estate</h3>
              <p className="text-lg font-sans text-primary-foreground/90 mb-8 leading-relaxed">
                Guanacaste is Costa Rica's fastest-growing tourism and real estate region. Acquiring a 1.25-acre parcel in a planned community near Playas del Coco represents a singular opportunity in a rising market.
              </p>
              
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <ShieldCheck className="text-secondary shrink-0" size={20} />
                  <span className="font-sans">Costa Rica is politically stable and eco-forward.</span>
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="text-secondary shrink-0" size={20} />
                  <span className="font-sans">A top global retirement and expat destination.</span>
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="text-secondary shrink-0" size={20} />
                  <span className="font-sans">Strong year-over-year property value appreciation in Guanacaste.</span>
                </li>
              </ul>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="py-32 px-6 bg-card border-t border-border">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <FadeIn>
              <h2 className="text-primary text-sm uppercase tracking-widest font-bold mb-4 font-sans">Inquire</h2>
              <h3 className="text-4xl md:text-5xl font-serif text-foreground mb-6">Claim Your Piece of Paradise</h3>
              <p className="text-lg text-muted-foreground font-sans mb-8">
                Lots are currently available for purchase. Contact our team to receive pricing details, lot availability, and to schedule a private tour of Artola Highlands.
              </p>
              
              <div className="flex items-center gap-4 text-foreground mb-12">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Send size={20} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-sans">Direct Email</p>
                  <a href="mailto:info@artolahighlands.cr" className="text-lg font-serif hover:text-primary transition-colors">
                    info@artolahighlands.cr
                  </a>
                </div>
              </div>
            </FadeIn>
          </div>
          
          <div>
            <FadeIn delay={0.2} className="bg-background p-8 shadow-lg rounded-sm border border-border">
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium font-sans">First Name</label>
                    <Input placeholder="John" className="bg-transparent rounded-sm" data-testid="input-first-name" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium font-sans">Last Name</label>
                    <Input placeholder="Doe" className="bg-transparent rounded-sm" data-testid="input-last-name" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium font-sans">Email Address</label>
                  <Input type="email" placeholder="john@example.com" className="bg-transparent rounded-sm" data-testid="input-email" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium font-sans">Phone Number (Optional)</label>
                  <Input type="tel" placeholder="+1 (555) 000-0000" className="bg-transparent rounded-sm" data-testid="input-phone" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium font-sans">Message</label>
                  <Textarea 
                    placeholder="I am interested in learning more about lot availability..." 
                    className="min-h-[120px] bg-transparent rounded-sm resize-none"
                    data-testid="input-message"
                  />
                </div>
                
                <Button className="w-full rounded-sm font-sans" size="lg" data-testid="button-submit-inquiry">
                  Send Inquiry
                </Button>
                <p className="text-xs text-center text-muted-foreground mt-4 font-sans">
                  This form is for demonstration purposes.
                </p>
              </form>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-black text-white py-12 px-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="font-serif text-2xl tracking-wide">Artola Highlands</h2>
          <p className="text-white/50 text-sm mt-2 font-sans">Guanacaste, Costa Rica</p>
        </div>
        
        <div className="text-sm text-white/50 font-sans text-center md:text-right">
          <p>&copy; {new Date().getFullYear()} Artola Highlands. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function TopNav() {
  return (
    <div className="fixed top-0 right-0 z-50 p-4 md:p-6">
      <a
        href="/portal/login"
        data-testid="link-hoa-portal"
        className="inline-flex items-center gap-2 bg-[#C8A96E] hover:bg-[#B8955A] border border-[#A07840] text-white text-sm font-sans tracking-wide px-5 py-2.5 rounded-sm transition-all duration-200 hover:scale-105 shadow-lg"
      >
        HOA Portal
        <ArrowRight size={14} />
      </a>
    </div>
  );
}

function Home() {
  return (
    <div className="min-h-[100dvh] w-full bg-background selection:bg-primary selection:text-white">
      <TopNav />
      <HeroSection />
      <TheVisionSection />
      <TheLandSection />
      <LocationSection />
      <LifestyleSection />
      <InfrastructureSection />
      <InvestmentSection />
      <ContactSection />
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
