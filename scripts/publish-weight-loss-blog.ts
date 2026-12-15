/**
 * Creates or updates the evidence-based weight-loss blog post in Sanity.
 *
 * Usage:
 *   Add SANITY_API_WRITE_TOKEN (Editor token) to .env.local, then:
 *   npx tsx --env-file=.env.local scripts/publish-weight-loss-blog.ts
 */
import { createClient } from 'next-sanity'

import { bullet, heading2, heading3, paragraph } from './lib/sanity-portable-text'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const token =
  process.env.SANITY_API_WRITE_TOKEN?.trim() ||
  process.env.SANITY_API_TOKEN?.trim() ||
  process.env.SANITY_AUTH_TOKEN?.trim()

const DOC_ID = 'post-sustainable-weight-loss-india'
const SLUG = 'sustainable-weight-loss-india-evidence-guide'

const COVER_IMAGE_URL =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=85&auto=format&fit=crop'

async function uploadMainImage(client: ReturnType<typeof createClient>) {
  const res = await fetch(COVER_IMAGE_URL)
  if (!res.ok) {
    console.warn('[publish] cover fetch failed', res.status)
    return undefined
  }
  const buffer = Buffer.from(await res.arrayBuffer())
  const asset = await client.assets.upload('image', buffer, {
    filename: 'weight-loss-india-cover.jpg',
    contentType: 'image/jpeg',
  })
  return {
    _type: 'image' as const,
    asset: { _type: 'reference' as const, _ref: asset._id },
    alt: 'Colourful Indian-style vegetarian bowl with vegetables and grains',
  }
}

const body = [
  paragraph(
    {
      text: 'If you live in India, weight management is rarely just “eat less.” You might be navigating office chai breaks, shared family meals, vegetarian protein limits, late dinners, and screens after dark — while headlines promise ',
    },
    { text: '10 kg in 10 days' },
    {
      text: '. The better question is: what do national surveys and clinical guidelines actually recommend — especially at a pace your body can sustain?',
    },
  ),
  paragraph(
    {
      text: 'This guide pulls together ',
    },
    { text: 'NFHS-5 national data', href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf' },
    { text: ', ' },
    { text: 'ICMR–NIN Dietary Guidelines for Indians (2024)', href: 'https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf' },
    {
      text: ', and established adult weight-management targets from the U.S. NHLBI expert panel (widely cited in clinical practice). It is general education — not a personal medical prescription. If you have diabetes, pregnancy, an eating disorder history, or sudden unexplained weight change, speak with your clinician first.',
    },
  ),
  heading2('How common is overweight and obesity in India?'),
  paragraph(
    {
      text: 'National Family Health Survey-5 (2019–21) measured height and weight in a huge national sample. Among adults aged 15–49, ',
    },
    { text: '24.0% of women', href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf' },
    { text: ' and ' },
    { text: '22.9% of men', href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf' },
    {
      text: ' were overweight or obese (BMI ≥25.0 kg/m²). Compared with NFHS-4 (2015–16), overweight/obesity rose from about 21% to 24% among women and 19% to 23% among men nationally (',
    },
    { text: 'PIB summary, 2022', href: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1823047&lang=2&reg=3' },
    { text: ').' },
  ),
  paragraph(
    {
      text: 'India also carries a “double burden”: NFHS-5 still found substantial underweight (BMI <18.5) alongside rising obesity — about 18.7% of women and 16.2% of men in the same age band were underweight. That is why blunt “one size fits all” dieting can backfire.',
    },
  ),
  paragraph(
    {
      text: 'For obesity specifically (BMI ≥30 by international cut-offs), WHO’s age-standardized estimate for Indian adults (18+) was about ',
    },
    { text: '7.2% in 2022', href: 'https://ourworldindata.org/grapher/obesity-prevalence-adults-who-gho?tab=table&time=2022' },
    {
      text: '. India also uses lower BMI action points for Asian populations in public health messaging — for example, MoHFW notes overweight from BMI 23.0–24.9 kg/m² and obesity from BMI ≥25 kg/m² for Indians (',
    },
    { text: 'PIB, 2025', href: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2107179&lang=2&reg=48' },
    { text: ').' },
  ),
  heading2('What is a safe, realistic rate of weight loss?'),
  paragraph(
    {
      text: 'ICMR–NIN (2024) is explicit: weight reduction should be gradual. Diets should not fall below ',
    },
    { text: '1,000 kcal/day', href: 'https://nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf' },
    { text: ' and must still deliver adequate nutrients. A loss of about ' },
    {
      text: '0.5 kg (half a kilogram) per week',
      href: 'https://www.timesnownews.com/health/icmr-dietary-guidelines-2024-medical-body-urges-people-to-avoid-rapid-weight-loss-obesity-drugs-article-110243320',
    },
    { text: ' is considered safe. Rapid weight-loss schemes and unsupervised anti-obesity drugs should be avoided.' },
  ),
  paragraph(
    {
      text: 'For context, NHLBI’s evidence-based guidelines for adults recommend losing about ',
    },
    { text: '1–2 lb (0.45–0.9 kg) per week', href: 'https://www.ncbi.nlm.nih.gov/books/NBK2004/' },
    { text: ' through a daily energy deficit of roughly ' },
    { text: '500–1,000 kcal', href: 'https://www.nhlbi.nih.gov/files/docs/guidelines/prctgd_c.pdf' },
    {
      text: ', with an initial goal of ~10% below starting weight over about six months — a pace linked to meaningful improvements in cardiometabolic risk markers in clinical trials.',
    },
  ),
  paragraph(
    {
      text: 'ICMR’s technical text adds nuance for higher-protein, calorie-reduced plans: a deficit of about ',
    },
    { text: '500–750 kcal/day', href: 'https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf' },
    {
      text: ' can help preserve lean mass if protein is adequate — but deficits beyond ~40% of daily energy needs are discouraged because the body may break down protein for fuel instead.',
    },
  ),
  heading2('Energy needs on Indian plates (without guesswork starvation)'),
  paragraph(
    {
      text: 'ICMR–NIN’s updated framework ties energy to body weight and activity — not a mythical 1,200 kcal label for everyone. The illustrated “',
    },
    { text: 'My Plate for the Day', href: 'https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf' },
    {
      text: '” uses a 2,000 kcal reference day built from millets/cereals, pulses, vegetables, fruits, nuts, and milk. Roughly, that pattern targets ~50–55% energy from carbohydrates, 10–15% from protein, and 20–30% from fats — with added sugar capped below 5% of daily energy.',
    },
  ),
  bullet(
    {
      text: 'Build meals from at least 5–7 food groups daily (ICMR–NIN), not from a single “detox” item.',
    },
  ),
  bullet({
    text: 'Favour whole grains and millets over refined maida-heavy snacks; pair cereals with pulses for amino acid balance.',
  }),
  bullet({
    text: 'Keep visible oils in check — the guidelines stress reducing calories from refined carbs and cooking oils when losing weight.',
  }),
  bullet({
    text: 'Treat sugar-sweetened beverages, fruit juices, biscuits, and deep-fried pakoras as occasional — they add calories with little micronutrient return.',
  }),
  heading2('Movement that matches Indian life — not only gym culture'),
  paragraph(
    {
      text: 'ICMR–NIN recommends a minimum of ',
    },
    { text: '30–45 minutes of brisk walking or moderate activity daily for adults', href: 'https://www.nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf' },
    {
      text: ', and about 60 minutes daily for children to help prevent overweight. WHO’s global target for adults is at least ',
    },
    {
      text: '150 minutes of moderate-intensity activity per week',
      href: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
    },
    { text: ' (or 75 minutes vigorous), plus muscle-strengthening twice weekly.' },
  ),
  paragraph({
    text: 'On busy weeks, “moderate” can mean brisk stair climbs, paced walking during phone calls, or a 40-minute weekend cycle — consistency beats heroic one-off sessions that leave you too sore to move the next day.',
  }),
  heading2('Waist size matters — not only the weighing scale'),
  paragraph(
    {
      text: 'Abdominal fat (higher waist circumference) is highlighted in ICMR–NIN Guideline 9 as a separate risk beyond BMI alone. NFHS-5 reported high waist-to-hip ratios in a large share of adults (e.g., ',
    },
    { text: '56.7% of women', href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf' },
    {
      text: ' with waist-to-hip ≥0.85). If your weight is stable but your waist keeps creeping up, review sleep, alcohol, stress eating, and ultra-processed snacks — not just the scale.',
    },
  ),
  heading2('A practical week on Indian food — evidence-aligned'),
  heading3('Breakfast'),
  bullet({ text: 'Vegetable upma or millet dosa with sambar; add a handful of peanuts or curd for protein.' }),
  bullet({ text: 'Eggs or sprouts if you eat them; otherwise paneer/tofu bhurji on rotation.' }),
  heading3('Lunch'),
  bullet({ text: 'Half plate vegetables (sabzi + salad), one quarter dal/rajma/chana, one quarter brown rice or two phulkas.' }),
  bullet({ text: 'Finish with fruit instead of sugary dessert.' }),
  heading3('Dinner'),
  bullet({ text: 'Lighter than lunch if you are sedentary after 8 pm: soup + grilled tandoori veg + roti; avoid second helpings of rice.' }),
  heading3('Smart swaps (small deficits add up)'),
  bullet({ text: 'Chai: reduce sugar gradually; skip packaged cookies with every cup.' }),
  bullet({ text: 'Restaurant: share a starter; choose tandoori/grilled over double-fried.' }),
  bullet({ text: 'Weekend: plan one millet-based meal instead of extra refined flour.' }),
  paragraph({
    text: 'None of this requires exotic imported “superfoods.” The point is a modest, steady energy deficit you can repeat for months — the pattern ICMR and NHLBI both describe as maintainable.',
  }),
  heading2('What to be skeptical about'),
  bullet({
    text: 'Claims faster than ~0.5–1 kg/week without medical supervision — ICMR explicitly warns against rapid loss.',
  }),
  bullet({ text: 'Juice-only cleanses (high glycemic load; low protein — poor satiety).' }),
  bullet({ text: 'Buying prescription anti-obesity medicines online without a clinician — ICMR–NIN advises avoiding unsupervised use.' }),
  bullet({
    text: 'Tracking only “calories in” while sleeping 5 hours: poor sleep is linked to higher appetite hormones in multiple clinical studies — aim for the 6–8 hour range ICMR cites for healthy sleep habits.',
  }),
  heading2('When to involve your doctor or dietitian'),
  bullet({ text: 'BMI ≥25 (Indian cut-off) with rising waist, hypertension, fatty liver, or prediabetes.' }),
  bullet({ text: 'Weight loss stalls for 6+ weeks despite consistent habits — rule out medications, thyroid issues, or unrealistic intake estimates.' }),
  bullet({ text: 'You are pregnant, breastfeeding, under 18, or have a history of eating disorders — do not self-prescribe aggressive deficits.' }),
  heading2('The bottom line'),
  paragraph(
    {
      text: 'In a country where roughly one in four reproductive-age adults is already overweight or obese (',
    },
    { text: 'NFHS-5', href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf' },
    {
      text: '), sustainable change looks boring on paper: nutrient-dense Indian meals, a real daily walk, sleep, and a slow calorie deficit aligned with ICMR’s ~0.5 kg/week guidance. That boring path is also the one guidelines trust — because it protects muscle, micronutrients, and your relationship with food.',
    },
  ),
  paragraph({
    text: 'At TheBeetamin, we use detailed assessments and personalised plans to translate this science into meals you can actually cook — not crash diets. If you want data-driven next steps, start with our free deficiency check and explore structured nutrition support when you are ready.',
  }),
  heading2('References & further reading'),
  bullet(
    { text: 'NFHS-5 India fact sheet (2019–21) — ' },
    {
      text: 'IIPS PDF',
      href: 'https://www.nfhsiips.in/assets/publication/NFHS-5/AllFact/India.pdf',
    },
  ),
  bullet(
    { text: 'ICMR–NIN Dietary Guidelines for Indians (2024) — ' },
    { text: 'full PDF', href: 'https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf' },
  ),
  bullet(
    { text: 'ICMR–NIN Guideline 9 booklet (lifestyle & obesity prevention) — ' },
    { text: 'PDF', href: 'https://www.nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf' },
  ),
  bullet(
    { text: 'NHLBI / NCBI — Clinical Guidelines on Overweight and Obesity in Adults — ' },
    { text: 'NCBI Bookshelf', href: 'https://www.ncbi.nlm.nih.gov/books/NBK2004/' },
  ),
  bullet(
    { text: 'WHO — Physical activity fact sheet — ' },
    { text: 'who.int', href: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity' },
  ),
  bullet(
    { text: 'PIB — Overview of obesity metrics in India (2025) — ' },
    { text: 'Press release', href: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2107179&lang=2&reg=48' },
  ),
  paragraph({
    text: 'Last updated: December 2025. We review this article when major national guidelines are revised.',
  }),
]

async function main() {
  if (!projectId) {
    console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID in environment.')
    process.exit(1)
  }
  if (!token) {
    console.error(
      'Missing SANITY_API_WRITE_TOKEN (Editor token from sanity.io/manage → API → Tokens). Add it to .env.local and re-run.',
    )
    process.exit(1)
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-03-01',
    token,
    useCdn: false,
  })

  const title =
    '24% of Indians Are Already Overweight—ICMR Says Crash Diets Make It Worse'
  const excerpt =
    'NFHS-5 mapped the rise. Before you trust “10 kg in 10 days,” read what national data and ICMR–NIN say about safe, sustainable fat loss on Indian plates.'
  const seoTitle = 'Weight Loss in India: NFHS-5 & ICMR Evidence Guide | TheBeetamin'
  const seoDescription =
    'Fact-based weight loss for Indians: NFHS-5 stats, ICMR safe pace (~0.5 kg/week), plate method, walking targets — no crash diet hype.'

  const mainImage = await uploadMainImage(client)

  const doc = {
    _id: DOC_ID,
    _type: 'post',
    title,
    slug: { _type: 'slug', current: SLUG },
    excerpt,
    author: 'TheBeetamin Team',
    publishedAt: new Date().toISOString(),
    body,
    seoTitle,
    seoDescription,
    ...(mainImage ? { mainImage } : {}),
  }

  const existing = await client.fetch<boolean>(`defined(*[_id == $id][0]._id)`, { id: DOC_ID })
  if (existing) {
    await client.patch(DOC_ID).set(doc).commit()
    console.log(`Updated post: ${SLUG}`)
  } else {
    await client.createOrReplace(doc)
    console.log(`Published new post: ${SLUG}`)
  }

  console.log(`Live at: /blog/${SLUG}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})