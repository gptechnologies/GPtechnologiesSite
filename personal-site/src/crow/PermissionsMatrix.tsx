import { Fragment, useId, useState } from 'react';

const roles = ['Buyer', 'Seller', 'Arbitrator'] as const;
type Role = (typeof roles)[number];

type ExampleAction = {
  name: string;
  roles: Role[];
  condition: string;
  description: string;
  state: string;
  funds: string;
};

// Illustrative only. Replace this list with verified contract permissions when available.
const actions: ExampleAction[] = [
  {
    name: 'Fund', roles: ['Buyer'], condition: 'Escrow awaiting funding',
    description: 'Deposit the agreed amount into the escrow.',
    state: 'Awaiting funding → Funded', funds: 'The agreement holds the buyer’s deposit.',
  },
  {
    name: 'Confirm', roles: ['Buyer'], condition: 'Escrow funded',
    description: 'Confirm that the seller fulfilled the agreement.',
    state: 'Funded → Confirmed', funds: 'The agreement can settle according to its payout rules.',
  },
  {
    name: 'Dispute', roles: ['Buyer', 'Seller'], condition: 'Escrow active',
    description: 'Request a decision from the designated arbitrator.',
    state: 'Active → In arbitration', funds: 'The funds stay locked while arbitration is pending.',
  },
  {
    name: 'Release', roles: ['Arbitrator'], condition: 'Settlement conditions satisfied',
    description: 'Settle the escrow in the seller’s favor.',
    state: 'In arbitration → Released', funds: 'The seller receives the payout set by the agreement.',
  },
  {
    name: 'Refund', roles: ['Arbitrator'], condition: 'Refund conditions satisfied',
    description: 'Settle the escrow in the buyer’s favor.',
    state: 'In arbitration → Refunded', funds: 'The buyer receives the refund set by the agreement.',
  },
];

export function PermissionsMatrix() {
  const id = useId();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="crow-matrix">
      <div className="crow-matrix-heading">
        <h3 id={id + '-heading'}>Who can act, and when?</h3>
        <span id={id + '-note'}>Illustrative permissions · Pending contract verification</span>
      </div>
      <p className="crow-matrix-intro">
        Every escrow operates according to predefined permissions and execution conditions. Participants can only execute authorized functions when the conditions established by the smart contract are satisfied.
      </p>
      <table aria-labelledby={id + '-heading'} aria-describedby={id + '-note'}>
        <thead>
          <tr>
            <th scope="col">Action</th>
            {roles.map(role => <th key={role} scope="col">{role}</th>)}
            <th scope="col">Execution condition</th>
          </tr>
        </thead>
        <tbody>
          {actions.map(action => {
            const isOpen = expanded === action.name;
            const detailId = id + '-' + action.name.toLowerCase();

            return (
              <Fragment key={action.name}>
                <tr className="crow-matrix-action" data-expanded={isOpen}>
                  <th scope="row">
                    <button type="button" aria-expanded={isOpen} aria-controls={detailId}
                      onClick={() => setExpanded(isOpen ? null : action.name)}
                    >
                      <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                      {action.name}
                    </button>
                  </th>
                  {roles.map(role => {
                    const eligible = action.roles.includes(role);
                    return (
                      <td key={role}>
                        <span className={eligible ? 'crow-eligible' : undefined} aria-hidden="true">
                          {eligible ? '✓' : '—'}
                        </span>
                        <span className="crow-sr-only">{eligible ? 'Eligible' : 'Unavailable'}</span>
                      </td>
                    );
                  })}
                  <td>{action.condition}</td>
                </tr>
                <tr id={detailId} className="crow-matrix-details" hidden={!isOpen}>
                  <td colSpan={5}>
                    <p>{action.description}</p>
                    <dl>
                      <div><dt>Authorized participants</dt><dd>{action.roles.join(', ')}</dd></div>
                      <div><dt>Prerequisites</dt><dd>{action.condition}</dd></div>
                      <div><dt>State change</dt><dd>{action.state}</dd></div>
                      <div><dt>Funds</dt><dd>{action.funds}</dd></div>
                    </dl>
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <div className="crow-matrix-legend" aria-hidden="true">
        <span><b className="crow-eligible">✓</b> Eligible when conditions are met</span>
        <span>— Unavailable in this example</span>
      </div>
    </div>
  );
}
