/* Site copy (hero, brief, footer). Everything the client may want to edit lives here. */
export const SITE = {
  brand: { script: 'Sunburn', state: 'STATE', full: 'Sunburn State Supply Co.' },
  nav: [
    { id: 'rack', num: '01', label: 'THE RACK' },
    { id: 'lineup', num: '02', label: 'THE LINEUP' },
    { id: 'brief', num: '03', label: 'THE BRIEF' },
  ],
  hero: {
    eyebrow: 'NOW DROPPING · PORT MIRAGE, SUNBURN STATE',
    seasonPre: 'SEASON ', seasonNum: 'VI', seasonPost: ' — THE GETAWAY COLLECTION',
    lede: 'Seven pieces. Six suspects. One clean exit. A heist-season wardrobe from the city where the sun sets pink and nobody saw anything.',
    ctaPrimary: 'HIT THE RACK →', ctaSecondary: 'MEET THE CREW',
    coords: "PORT MIRAGE · 25°46'N",
    mission: { eyebrow: 'MISSION', title: 'DRESS FOR THE GETAWAY', text: 'Objective: get the look before the sun goes down.' },
  },
  marquee: [
    { t: '★★★★★', k: 'a' }, { t: 'WANTED', k: 'd' }, { t: 'Season VI', k: 'd' }, { t: 'No refunds on alibis', k: 's' },
    { t: 'SEVEN PIECES', k: 'd' }, { t: 'SIX SUSPECTS', k: 'a' }, { t: 'One clean exit', k: 's' }, { t: 'PORT MIRAGE', k: 'a' },
    { t: 'Dress for the getaway', k: 's' },
  ] as { t: string; k: 'a' | 'd' | 's' }[],
  rack: {
    title: 'THE RACK',
    sub: 'Seven pieces on one rail. Hover to pull one out, click to try it on, drag to see the back.',
    hint: 'DRAG THE PIECE TO TURN IT · SCROLL OR ← → FOR THE NEXT',
    shipping: 'Ships same day from Port Mirage when ordered before 4 pm. Thirty days to return it, prepaid label, no questions asked.',
  },
  lineup: {
    title: 'TRY THE LOOK.',
    sub: 'Six suspects, styled head to toe. Click the one in front to isolate the look, then tap a pin.',
    hint: 'CLICK TO ISOLATE · DRAG TO SPIN THE LINEUP',
  },
  brief: {
    title: 'THE BRIEF',
    sub: 'Everything you need to know before the drop.',
    cards: [
      { t: 'MADE IN SMALL RUNS', p: 'Every piece is cut in batches of two hundred. When the rack is empty, it stays empty.' },
      { t: 'AIRBRUSHED BY HAND', p: 'The denim back panels are painted one at a time on the boardwalk. No two sunsets match.' },
      { t: 'SHIPS SAME DAY', p: 'Order before 4 pm and it leaves the shop before sunset. Tracking arrives by text.' },
      { t: 'FREE RETURNS, NO QUESTIONS', p: "Thirty days, prepaid label. We don't ask where it has been. We never do." },
    ],
    headline: 'NO WITNESSES.',
    script: 'Only fits.',
    formLabel: 'GET THE NEXT DROP BEFORE IT HITS THE STREET',
    placeholder: 'you@hideout.com',
    button: 'GET ON THE LIST',
    note: 'Demo form. Nothing is sent.',
  },
  footer: { left: 'STATE SUPPLY CO.', center: 'PORT MIRAGE · EST. 2026', right: 'ALL CHARACTERS AND PLACES ARE FICTIONAL.' },
  demo: 'Demo store: nothing is charged.',
}
