export interface Project {
  id: string;
  category: string;
  group: string;
  activity: string;
  visualDescription: string;
  title: string;
  description: string;
  showcase?: string;
  link?: string;
  resources?: Array<{
    label: string;
    href: string;
  }>;
}

export const projects: Project[] = [
  {
    id: 'voicemail',
    showcase: '/work/voicemail',
    group: 'AI assistants',
    category: 'Customer service',
    title: 'AI voicemail',
    description:
      'When a team misses a call, the assistant answers questions using approved business information. It asks what the caller needs and sends a summary with their number and preferred callback time.',
    activity: 'Answer → understand → coordinate',
    visualDescription:
      'A ringing phone sends a voice waveform to an agent, which creates a transcript and a callback request.',
  },
  {
    id: 'rfp',
    group: 'AI assistants',
    category: 'Proposals',
    title: 'RFP response assistant',
    description:
      'Proposal teams can start with a draft built from previous submissions, company documents and current research. The assistant pulls relevant material together for each question so the team can review the answers in context.',
    activity: 'Gather → synthesize → draft',
    visualDescription:
      'Knowledge sources send information into an agent, which assembles a proposal document.',
  },
  {
    id: 'purchase-offer',
    group: 'AI assistants',
    category: 'Real estate',
    title: 'Purchase agreements',
    description:
      'An agent starts with a property address. Our tool looks up property details and uses AI to fill in the remaining terms from a voice note or text. The agent can review the draft, save it and export a PDF.',
    activity: 'Find → fill → export',
    visualDescription:
      'Property details travel from a house into an agreement, and the completed document receives a checkmark.',
    link: 'https://purchaseandoffertool.vercel.app/',
  },
  {
    id: 'audit',
    group: 'Operations',
    category: 'Private equity',
    title: 'Financial document review',
    description:
      'Our review tool checks financial statements, investor notices and capital calls. It flags totals that don’t add up, inconsistent formatting and language that needs a second look.',
    activity: 'Review → reconcile → verify',
    visualDescription:
      'A scanning bar reviews financial documents, flags a mismatch, and verifies the reconciled totals.',
  },
  {
    id: 'forecasting',
    group: 'Operations',
    category: 'Financial planning',
    title: 'Contract forecasting',
    description:
      'We connected Salesforce contract records to billing schedules and board reports. Finance teams can trace expected revenue and invoices across the life of each contract.',
    activity: 'Ingest → forecast → report',
    visualDescription:
      'Contract records feed a billing timeline, and forecast bars rise into a board reporting chart.',
  },
  {
    id: 'billing',
    group: 'Operations',
    category: 'Accounting',
    title: 'Portfolio company billing',
    description:
      'We built a tool that matches travel and entertainment expenses to general ledger entries and prepares a separate invoice for each portfolio company.',
    activity: 'Collect → organize → invoice',
    visualDescription:
      'Travel and expense receipts move into a ledger and become one organized invoice.',
  },
  {
    id: 'cot',
    showcase: '/work/cot',
    group: 'Markets',
    category: 'Market research',
    title: 'Commitments of Traders charts',
    description:
      'Our interactive charts turn weekly Commitments of Traders reports into a history of noncommercial positions. Researchers can compare long and short positions over time.',
    activity: 'Weekly reports → a clearer picture',
    visualDescription:
      'Weekly data flows into a chart with two evolving position lines and a report beside it.',
    link: 'https://cot-chartsv4.vercel.app/',
  },
  {
    id: 'chainideas',
    showcase: '/work/chainideas',
    group: 'Markets',
    category: 'Market monitoring',
    title: 'ChainIdeas',
    description:
      'We built a scanner that finds new trading pairs on Solana and Robinhood Chain. Users set filters for age, volume and liquidity and receive alerts when a pair meets their criteria.',
    activity: 'Discover → screen → alert',
    visualDescription:
      'Solana and Robinhood Chain send data into Discovery. Age, Volume, and Liquidity indicators turn green before a qualified token travels to the results dashboard.',
  },
  {
    id: 'crow',
    showcase: '/work/crow',
    group: 'Markets',
    category: 'Digital agreements',
    title: 'Crow',
    description:
      'We built an escrow application for Ethereum and Arbitrum. Both parties agree on terms and choose an arbitrator before the buyer funds the agreement. The contract releases funds after confirmation or arbitration.',
    activity: 'Terms → funding → settlement → release',
    visualDescription:
      'An illustrative escrow with a $250 amount and settlement date. The provider creates the terms and designates the arbitrator above the contract. The buyer deposits coins, filling the funds bar gold. The provider accepts the funded agreement, turning the bar green. At settlement, the arbitrator sends a signature and the funds are released to the provider.',
    link: 'https://sendacrow.xyz',
    resources: [
      {
        label: 'Arbitrum contract',
        href: 'https://arbiscan.io/address/0x0798065Ea3867CaEBa7bBF124E0B599f70226ABE#code',
      },
      {
        label: 'Ethereum contract',
        href: 'https://etherscan.io/address/0x0798065Ea3867CaEBa7bBF124E0B599f70226ABE#code',
      },
    ],
  },
];
