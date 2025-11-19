import Link from 'next/link';
import SearchTabSwitcher from '@/app/components/SearchTabSwitcher';
import { AnimatedLink } from '@/app/components/AnimatedLink';
import { FeaturedProjectsWrapper } from '@/app/components/FeaturedProjectsWrapper';
import { InteractiveWardExplorer } from '@/app/components/InteractiveWardExplorer';
import { AnimatedCounter } from '@/app/components/AnimatedCounter';

// Mock data for fallback to prevent DB connection issues blocking the UI
const FALLBACK_STATS = {
  totalWorkOrders: 13382,
  totalSpending: "75210000000",
  verifiedCount: 450,
  verifiedPercentage: 3.36,
  totalWards: 243
};

async function getStats() {
  // For now, let's return fallback data to debug the rendering issue
  // If this loads, we know the issue is the DB connection hanging
  return FALLBACK_STATS;
}

function StatBlock({ label, value, sub, delay }: { label: string, value: React.ReactNode, sub: string, delay: string }) {
  return (
    <div className={`flex flex-col items-start justify-between p-6 border-l border-border first:border-l-0 opacity-0 animate-reveal ${delay}`}>
      <span className="text-xs font-mono text-ink-light uppercase tracking-wider mb-2">{label}</span>
      <div className="text-4xl md:text-5xl font-display font-medium text-ink tracking-tight my-2">
        {value}
      </div>
      <span className="text-sm text-ink-light/80 font-sans">{sub}</span>
    </div>
  );
}

export default async function Home() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-canvas selection:bg-accent selection:text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="w-full px-6 py-6 flex justify-between items-center opacity-0 animate-reveal">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-accent rounded-full"></div>
          <span className="font-display font-bold text-lg tracking-tight">NAMMA CITY</span>
        </div>
        <div className="flex gap-6 font-mono text-sm text-ink-light">
          <AnimatedLink href="/wards" className="hover:text-ink transition-colors">WARDS</AnimatedLink>
          <AnimatedLink href="/how-it-works" className="hover:text-ink transition-colors">METHODOLOGY</AnimatedLink>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24">
        {/* Hero Section */}
        <div className="flex flex-col items-center text-center mb-20">
          <h1 className="text-6xl md:text-8xl font-display font-medium leading-[0.9] tracking-tight mb-8 opacity-0 animate-slide-up stagger-1 text-balance">
            The Public Ledger <br />
            <span className="italic text-ink-light">of Bangalore</span>
          </h1>
          
          <p className="max-w-xl text-lg md:text-xl text-ink-light font-sans leading-relaxed mb-12 opacity-0 animate-reveal stagger-2">
            Track every rupee of municipal spending. Verified work orders, satellite imagery, and street-level data for all 243 wards.
          </p>

          <div className="w-full opacity-0 animate-reveal stagger-3">
            <SearchTabSwitcher />
          </div>
        </div>

        {/* Stats Ledger */}
        <div className="border-y border-border mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            <StatBlock 
              label="Total Work Orders" 
              value={<AnimatedCounter value={stats.totalWorkOrders} duration={2} />} 
              sub="Tracked since 2018"
              delay="stagger-1"
            />
            <StatBlock 
              label="Public Spending" 
              value={<AnimatedCounter value={Number(stats.totalSpending) / 10000000} duration={2} prefix="₹" suffix="Cr" />} 
              sub="Allocated budget"
              delay="stagger-2"
            />
            <StatBlock 
              label="Verification Rate" 
              value={<AnimatedCounter value={Math.round(stats.verifiedPercentage)} duration={2} suffix="%" />} 
              sub="Confirmed via Street View"
              delay="stagger-3"
            />
          </div>
        </div>

        {/* Feature: Map Explorer */}
        <div className="mb-32 opacity-0 animate-reveal stagger-4">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-3xl font-display">Ward Explorer</h2>
            <Link href="/wards" className="font-mono text-sm text-accent hover:underline flex items-center gap-1">
              FULL MAP <span className="text-lg">→</span>
            </Link>
          </div>
          <div className="rounded-3xl overflow-hidden border border-border shadow-2xl shadow-ink/5">
            <InteractiveWardExplorer />
          </div>
        </div>

        {/* Feature: Projects */}
        <div className="mb-24">
           <div className="flex items-center gap-4 mb-12 opacity-0 animate-reveal">
              <h2 className="text-3xl font-display">Recent Works</h2>
              <div className="h-px flex-1 bg-border"></div>
           </div>
           <FeaturedProjectsWrapper />
        </div>

        {/* Popular Wards - Ticker Style */}
        <div className="mb-24">
          <h2 className="text-3xl font-display mb-8">Trending Wards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {[
               { id: 87, name: "Koramangala", color: "hover:border-accent" },
               { id: 88, name: "Domlur", color: "hover:border-highlight" },
               { id: 89, name: "Konena Agrahara", color: "hover:border-success" }
             ].map((ward, i) => (
               <Link key={ward.id} href={`/ward/${ward.id}`}>
                 <div className={`group p-6 bg-paper rounded-xl border border-transparent ${ward.color} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer`}>
                   <div className="flex justify-between items-start mb-4">
                     <span className="font-mono text-xs text-ink-light">WARD {ward.id}</span>
                     <div className="w-2 h-2 rounded-full bg-ink group-hover:animate-pulse"></div>
                   </div>
                   <h3 className="text-2xl font-display mb-2 group-hover:text-accent transition-colors">{ward.name}</h3>
                   <div className="text-sm text-ink-light flex items-center gap-2">
                     <span>View Report</span>
                     <span className="group-hover:translate-x-1 transition-transform">→</span>
                   </div>
                 </div>
               </Link>
             ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-paper py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start gap-12">
           <div>
             <h4 className="font-display text-xl mb-4">Namma City</h4>
             <p className="font-sans text-ink-light max-w-xs leading-relaxed">
               A citizen initiative to decode municipal data. 
               Built with <a href="https://data.opencity.in" className="underline decoration-accent decoration-2">OpenCity</a> data.
             </p>
           </div>
           <div className="grid grid-cols-2 gap-12 font-mono text-sm">
             <div className="flex flex-col gap-4">
               <span className="text-ink-light uppercase tracking-wider text-xs">Platform</span>
               <Link href="/wards" className="hover:text-accent">Ward Map</Link>
               <Link href="/how-it-works" className="hover:text-accent">Methodology</Link>
               <Link href="/api/stats" className="hover:text-accent">API Access</Link>
             </div>
             <div className="flex flex-col gap-4">
               <span className="text-ink-light uppercase tracking-wider text-xs">Connect</span>
               <a href="#" className="hover:text-accent">Twitter</a>
               <a href="#" className="hover:text-accent">GitHub</a>
               <a href="#" className="hover:text-accent">Email</a>
             </div>
           </div>
        </div>
      </footer>
    </div>
  );
}
