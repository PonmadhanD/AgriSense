/**
 * Organic manure preparation tutorials.
 *
 * Kept separate from the page so the video list can be edited without touching
 * component code. `matches` links a tutorial to the manure names used by the
 * fertilizer recommendation (see `organicOptions` / the nutrient plan) so the
 * page can highlight tutorials that correspond to a recommended input.
 *
 * Display names, descriptions and category labels are resolved through the
 * central translation catalogue using the ids below.
 */

export const videoCategories = [
  { id: 'all', labelKey: 'video.categories.all' },
  { id: 'vermicompost', labelKey: 'video.categories.vermicompost' },
  { id: 'liquid', labelKey: 'video.categories.liquid' },
  { id: 'enriched', labelKey: 'video.categories.enriched' },
]

export const organicVideos = [
  {
    id: 'vermicompost',
    youtubeId: '3KflpLApk7o',
    name: 'Vermicompost',
    tamil: 'மண்புழு உரம்',
    description:
      'Build a shaded worm bed from farm waste and cow dung, then harvest nutrient-rich castings in 45–60 days.',
    language: 'Tamil',
    category: 'vermicompost',
    channel: 'AGRO GOOGLE',
    matches: ['Vermicompost'],
  },
  {
    id: 'enriched-manure',
    youtubeId: 'V-4ejCMF7zw',
    name: 'Enriched Organic Manure',
    tamil: 'உட்டமேற்றிய தொழுவுரம்',
    description:
      'Fortify decomposed farmyard manure with rock phosphate and a microbial culture to raise its nutrient content.',
    language: 'Tamil',
    category: 'enriched',
    channel: 'Tamil Native Farmer',
    matches: ['Enriched Organic Manure'],
  },
  {
    id: 'jeevamrutham',
    youtubeId: 'yml_EM5VmkE',
    name: 'Jeevamrutham',
    tamil: 'ஜீவாமிர்தம்',
    description:
      'Ferment cow dung, cow urine, jaggery and pulse flour into a microbial liquid feed for soil and crops.',
    language: 'Tamil',
    category: 'liquid',
    channel: 'Sirkali TV',
    matches: ['Jeevamrutham'],
  },
  {
    id: 'panchagavya',
    youtubeId: 'kgeMecOCbVQ',
    name: 'Panchagavya',
    tamil: 'பஞ்சகவ்யம்',
    description:
      'Prepare the traditional five-ingredient liquid manure from cow products for foliar and soil application.',
    language: 'English',
    category: 'liquid',
    channel: 'Dlog Technologies',
    matches: ['Panchagavya'],
  },
]

export const watchUrl = (video) => `https://www.youtube.com/watch?v=${video.youtubeId}`

export const thumbUrl = (video) => `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
