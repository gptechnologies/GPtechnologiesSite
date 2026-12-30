import type { ProjectFeature } from '../components/ProjectFeatures';
import { Icon } from '../voicemail/Icon';
import { PermissionsMatrix } from './PermissionsMatrix';

const agreement = [
  ['Amount', '500 USDC'],
  ['Buyer', '0x4B1F…A612'],
  ['Seller', '0x98EA…73B1'],
  ['Arbitrator', '0xC290…816F'],
];

function AgreementIllustration() {
  return (
    <div className="crow-feature-art">
      <div className="crow-agreement crow-node">
        <h3><Icon name="file" /> Example agreement</h3>
        <dl>
          {agreement.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <span className="crow-locked"><Icon name="lock" /> Terms locked</span>
      </div>
    </div>
  );
}

function SettlementIllustration() {
  return (
    <div className="crow-feature-art crow-diagram">
      <div className="crow-node crow-decision"><Icon name="scales" /> Arbitrator decision</div>
      <div className="crow-connector" aria-hidden="true" />
      <div className="crow-branches crow-outcomes">
        <div className="crow-node"><small>Terms met</small><strong>Pay seller</strong></div>
        <div className="crow-node"><small>Terms unmet</small><strong>Refund buyer</strong></div>
      </div>
      <span className="crow-diagram-caption">Example settlement · 500 USDC</span>
    </div>
  );
}

function ArchitectureIllustration() {
  return (
    <div className="crow-feature-art crow-diagram">
      <div className="crow-branches crow-participants">
        <div className="crow-node">Buyer</div>
        <div className="crow-node">Seller</div>
        <div className="crow-node">Arbitrator</div>
      </div>
      <div className="crow-connector" aria-hidden="true" />
      <div className="crow-node crow-wallet">Wallet signatures</div>
      <div className="crow-connector" aria-hidden="true" />
      <div className="crow-node crow-contract">
        <Icon name="lock" />
        <span><strong>Escrow contract</strong><small>Arbitrum</small></span>
      </div>
    </div>
  );
}

export const features: ProjectFeature[] = [
  {
    label: 'Escrow Creation & Funding',
    description: 'Create peer-to-peer escrow agreements with customizable terms, payment amounts, participating parties, and designated arbitrators. Fund the agreement upfront. All terms, participants, and settlement conditions are immutable once the escrow is created.',
    tags: ['Arbitrum', 'Smart Contracts', 'Wallet Integration'],
    illustration: <AgreementIllustration />,
  },
  {
    label: 'Arbitration & Settlement',
    description: 'Participants choose their own arbitrators when creating an escrow. Designated arbitrators determine whether the agreed conditions have been satisfied when arbitration is required. Funds are distributed according to the payout or refund logic established at creation.',
    tags: ['On-chain Arbitration', 'Smart Contracts', 'Programmable Settlement'],
    illustration: <SettlementIllustration />,
  },
  {
    label: 'Actions & Permissions',
    content: <PermissionsMatrix />,
  },
  {
    label: 'Architecture & Technology',
    description: 'Crow is built around smart contracts deployed on Arbitrum that govern the creation, funding, arbitration, and settlement of peer-to-peer escrow agreements. The contracts enforce participant permissions, immutable agreement parameters, and predetermined distribution logic. A web interface enables participants to interact with their escrows through connected wallets.',
    tags: ['Arbitrum', 'EVM', 'Smart Contracts', 'Web3', 'Next.js', 'React', 'Viem', 'Solidity', 'Hardhat'],
    illustration: <ArchitectureIllustration />,
  },
];
