// Every list the robot reads. All of them are published to be read by programs: hiring boards with an open list, and news feeds.
// Left out on purpose: LinkedIn (its rules forbid robots), EURAXESS and UNDP (they refuse them), ReliefWeb (needs a name they approve first).
const board = (reader, link) => (list) => list.map(([id, org]) => ({ id: `${reader}-${id.toLowerCase()}`, name: org, org, reader, url: link(id) }));

const greenhouse = board('greenhouse', (id) => `https://boards-api.greenhouse.io/v1/boards/${id}/jobs`)([
  ['waymo', 'Waymo'], ['robinhood', 'Robinhood'], ['spacex', 'SpaceX'], ['stripe', 'Stripe'], ['pinterest', 'Pinterest'], ['imc', 'IMC'], ['databricks', 'Databricks'], ['airbnb', 'Airbnb'],
  ['coinbase', 'Coinbase'], ['celonis', 'Celonis'], ['cloudflare', 'Cloudflare'], ['jumptrading', 'Jump Trading'], ['mongodb', 'MongoDB'], ['roblox', 'Roblox'], ['figma', 'Figma'], ['duolingo', 'Duolingo'],
  ['datadog', 'Datadog'], ['wolt', 'Wolt'], ['asana', 'Asana'], ['hellofresh', 'HelloFresh'], ['graphcore', 'Graphcore'], ['onemedical', 'One Medical'], ['deliveroo', 'Deliveroo'], ['dropbox', 'Dropbox'],
  ['sumup', 'SumUp'], ['akunacapital', 'Akuna Capital'], ['nuro', 'Nuro'], ['wikimedia', 'Wikimedia Foundation'], ['anthropic', 'Anthropic'], ['elastic', 'Elastic'], ['gitlab', 'GitLab'], ['twilio', 'Twilio'],
  ['reddit', 'Reddit'], ['canonical', 'Canonical'], ['adyen', 'Adyen'], ['mozilla', 'Mozilla'], ['careem', 'Careem'], ['janestreet', 'Jane Street'],
]);
const lever = board('lever', (id) => `https://api.lever.co/v0/postings/${id}?mode=json`)([['palantir', 'Palantir'], ['matchgroup', 'Match Group'], ['veepee', 'Veepee']]);
const ashby = board('ashby', (id) => `https://api.ashbyhq.com/posting-api/job-board/${id}`)([['ramp', 'Ramp'], ['notion', 'Notion'], ['perplexity', 'Perplexity']]);
const smart = board('smartrecruiters', (id) => `https://api.smartrecruiters.com/v1/companies/${id}/postings?q=intern&limit=100`)([
  ['AECOM2', 'AECOM'], ['BoschGroup', 'Bosch'], ['AccorHotel', 'Accor'], ['Eurofins', 'Eurofins'], ['SGS', 'SGS'], ['DeliveryHero', 'Delivery Hero'], ['NielsenIQ', 'NielsenIQ'], ['Devoteam', 'Devoteam'], ['Sixt', 'Sixt'],
  ['Equinox', 'Equinox'], ['Wise', 'Wise'], ['Continental', 'Continental'], ['WesternDigital', 'Western Digital'], ['Ubisoft2', 'Ubisoft'], ['Experian', 'Experian'], ['Nagarro1', 'Nagarro'],
]);
const news = [
  ['opportunitydesk', 'Opportunity Desk', 'https://opportunitydesk.org/feed/'], ['ofa', 'Opportunities for Africans', 'https://www.opportunitiesforafricans.com/feed/'], ['scholars4dev', 'scholars4dev', 'https://www.scholars4dev.com/feed/'],
  ['circle', 'Opportunities Circle', 'https://www.opportunitiescircle.com/feed/'], ['corner', 'Scholarships Corner', 'https://scholarshipscorner.website/feed/'], ['profellow', 'ProFellow', 'https://www.profellow.com/feed/'], ['mladiinfo', 'Mladiinfo', 'https://www.mladiinfo.eu/feed/'],
  ['oyaop', 'OYA Opportunities', 'https://oyaop.com/feed/'], ['corners', 'Opportunities Corners', 'https://opportunitiescorners.com/feed/'], ['union', 'Scholarship Union', 'https://scholarshipunion.com/feed/'],
].map(([id, name, url]) => ({ id, name, reader: 'news', url, pages: 3 }));

export const SOURCES = [
  { id: 'un', name: 'UN Careers', reader: 'un', url: 'https://careers.un.org/jobfeed' },
  // CERN answers every opening, not only the word "intern": studentships and the doctoral programme are there too.
  { id: 'cern', name: 'CERN', org: 'CERN', reader: 'smartrecruiters', url: 'https://api.smartrecruiters.com/v1/companies/CERN/postings?limit=100' },
  ...news, ...greenhouse, ...lever, ...ashby, ...smart,
];
