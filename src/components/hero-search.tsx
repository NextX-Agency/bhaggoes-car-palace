import { Search } from "lucide-react";
import Link from "next/link";
import { brandLogoMap } from "@/components/brand-logo";
import { VehicleMakeModelFilter } from "@/components/vehicle-make-model-filter";

export function HeroSearch({ makes, modelsByMake, currencies }: { makes: string[]; modelsByMake: Record<string, string[]>; currencies: string[] }) {
  return <form action="/cars" className="hero-search" role="search" aria-label="Search cars">
    <label className="field hero-search-keyword">Search<input type="search" name="search" placeholder="Model, stock no., color, year…" enterKeyHint="search" /></label>
    <VehicleMakeModelFilter makes={makes} modelsByMake={modelsByMake} logos={brandLogoMap(makes)} layout="hero" />
    <label className="field">{currencies.length === 1 ? `Max price (${currencies[0]})` : "Max price"}<input name="maxPrice" type="text" inputMode="numeric" placeholder="No limit" /></label>
    <label className="field hero-search-advanced">Year<input name="year" type="number" inputMode="numeric" min="1886" max="2200" placeholder="Any year" /></label>
    <button className="button button-primary" type="submit"><Search size={18} aria-hidden="true" /> Search cars</button>
    <Link className="hero-search-more" href="/cars">More filters</Link>
  </form>;
}
