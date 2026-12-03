import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { Suspense } from 'react'
import Footer from '@/components/ui/Footer'
import Newsletter from '@/components/ui/Newsletter'
import { buildAllRegionPins } from '@/lib/all-region-pins'
import type { PlanVenue } from '@/lib/plan-itinerary'
import { PLAN_SESSION_COOKIE, verifyPlanSession } from '@/lib/plan-session'
import { PlanClient } from './PlanClient'

// Always server-render: the planner must be in the HTML itself, never an
// empty static shell that depends on client chunks to appear.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Plan Your Trip',
  description:
    'Build a day-by-day Napa Valley itinerary from the Wine Spectator guide — tastings, restaurants, hotels, and things to do, matched to your trip.',
}

export default async function PlanPage() {
  // Decide locked vs. unlocked on the server so the first render is already right.
  const cookieStore = await cookies()
  const unlocked = verifyPlanSession(cookieStore.get(PLAN_SESSION_COOKIE)?.value) !== null

  const pins = await buildAllRegionPins()
  const venues: PlanVenue[] = pins.map((pin) => ({
    slug: pin.slug,
    name: pin.name,
    category: pin.category,
    region: pin.region,
    address: pin.excerpt,
    href: pin.href,
    coords: pin.coords,
    thumb: pin.thumb,
    editorial: pin.editorial,
  }))

  return (
    <div className="grain" style={{ minHeight: '100vh' }}>
      <Suspense fallback={null}>
        <PlanClient venues={venues} initialUnlocked={unlocked} />
      </Suspense>
      <Newsletter />
      <Footer />
    </div>
  )
}
