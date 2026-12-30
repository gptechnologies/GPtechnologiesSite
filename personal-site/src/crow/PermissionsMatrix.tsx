import { Fragment, useId, useState } from 'react';

const roles = ['Buyer', 'Seller', 'Arbitrator', 'Anyone else'] as const;
type Role = (typeof roles)[number];

type EscrowAction = {
  name: string;
  functions: string[];
  roles: readonly Role[];
  condition: string;
  state: string;
  funds: string;
};

const mutualState = 'The first approval records consent. With both approvals, the escrow resolves immediately if there are no arbitrators. Otherwise, it enters a 30-day override window.';
const arbitrationCondition = 'An appointed arbitrator who has not voted can vote after the settlement date on a fully funded CREATED or ACTIVE escrow, or during a pending mutual resolution’s override window.';
const arbitrationThreshold = 'One vote with a single arbitrator, or two matching votes with three arbitrators.';

const actions: EscrowAction[] = [
  {
    name: 'Create escrow',
    functions: ['createEscrowSimple()', 'createEscrow()'],
    roles,
    condition: 'Valid parties, an allowlisted token, a valid amount and settlement date, and zero, one or three valid arbitrators.',
    state: 'A new escrow enters CREATED. Its parties and terms are fixed.',
    funds: 'The escrow starts unfunded.',
  },
  {
    name: 'Fund',
    functions: ['transfer()'],
    roles,
    condition: 'Send the accepted token directly to the escrow. The buyer usually funds it, but anyone can transfer tokens.',
    state: 'The balance increases. A transfer does not change the escrow status.',
    funds: 'The escrow contract holds the transferred tokens.',
  },
  {
    name: 'Confirm funding',
    functions: ['sellerConfirm()'],
    roles: ['Seller'],
    condition: 'The escrow is CREATED and fully funded. Seller confirmation is optional.',
    state: 'CREATED → ACTIVE.',
    funds: 'The tokens remain in escrow.',
  },
  {
    name: 'Settle after date',
    functions: ['settle()'],
    roles,
    condition: 'The escrow is CREATED or ACTIVE, fully funded, and has no arbitrators. The settlement date has been reached.',
    state: 'CREATED or ACTIVE → SETTLED.',
    funds: 'The contract pays the seller under the agreed payout rules.',
  },
  {
    name: 'Refund underfunded',
    functions: ['refundUnderfunded()'],
    roles,
    condition: 'The escrow is CREATED, the settlement date has been reached, and the balance is below the target.',
    state: 'CREATED → REFUNDED.',
    funds: 'Any remaining balance goes to the buyer’s designated refund address.',
  },
  {
    name: 'Approve mutual settlement',
    functions: ['approveMutualSettle()'],
    roles: ['Buyer', 'Seller'],
    condition: 'The escrow is CREATED or ACTIVE and the caller has not already approved settlement. Both approvals are required, and the escrow must be fully funded at the second approval.',
    state: mutualState,
    funds: 'The seller is paid when settlement executes. Funds stay in escrow during any override window.',
  },
  {
    name: 'Approve mutual refund',
    functions: ['approveMutualRefund()'],
    roles: ['Buyer', 'Seller'],
    condition: 'The escrow is CREATED or ACTIVE and the caller has not already approved a refund. Both approvals are required.',
    state: mutualState,
    funds: 'The balance goes to the buyer’s designated refund address when the refund executes.',
  },
  {
    name: 'Finalize mutual resolution',
    functions: ['finalizeMutualResolution()'],
    roles,
    condition: 'A mutual resolution is pending and the 30-day override window has ended. A settlement still requires full funding.',
    state: 'PENDING_MUTUAL_RESOLUTION → SETTLED or REFUNDED.',
    funds: 'The pending outcome determines whether the seller is paid or the buyer is refunded.',
  },
  {
    name: 'Arbitrator settlement',
    functions: ['arbSettle()', 'arbVoteSettle()'],
    roles: ['Arbitrator'],
    condition: arbitrationCondition + ' Settlement requires full funding.',
    state: 'Votes are recorded. The escrow becomes SETTLED at the required threshold. ' + arbitrationThreshold,
    funds: 'The contract pays the seller when the vote threshold is reached.',
  },
  {
    name: 'Arbitrator refund',
    functions: ['arbRefund()', 'arbVoteRefund()'],
    roles: ['Arbitrator'],
    condition: arbitrationCondition,
    state: 'Votes are recorded. The escrow becomes REFUNDED at the required threshold. ' + arbitrationThreshold,
    funds: 'The balance goes to the buyer’s designated refund address when the vote threshold is reached.',
  },
];

function FunctionNames({ names }: { names: string[] }) {
  return <span className="crow-matrix-functions">{names.map(name => <code key={name}>{name}</code>)}</span>;
}

export function PermissionsMatrix() {
  const id = useId();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="crow-matrix">
      <div className="crow-matrix-heading">
        <h3 id={id + '-heading'}>Who can act, and when?</h3>
      </div>
      <p className="crow-matrix-intro">
        The contract checks the escrow state and the calling address where a role is required.
        Anyone can trigger public actions once their conditions are met.
      </p>
      <p className="crow-matrix-hint">Open an action to see its functions and execution conditions.</p>
      <table aria-labelledby={id + '-heading'}>
        <thead>
          <tr>
            <th scope="col">Action</th>
            {roles.map(role => <th className="crow-matrix-role" key={role} scope="col">{role}</th>)}
            <th className="crow-matrix-condition" scope="col">Execution condition</th>
          </tr>
        </thead>
        <tbody>
          {actions.map((action, index) => {
            const isOpen = expanded === action.name;
            const detailId = id + '-action-' + index;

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
                    <FunctionNames names={action.functions} />
                  </th>
                  {roles.map(role => {
                    const eligible = action.roles.includes(role);
                    return (
                      <td className="crow-matrix-role" key={role}>
                        <span className={eligible ? 'crow-eligible' : undefined} aria-hidden="true">
                          {eligible ? '✓' : '—'}
                        </span>
                        <span className="crow-sr-only">{eligible ? 'Eligible' : 'Unavailable'}</span>
                      </td>
                    );
                  })}
                  <td className="crow-matrix-condition">{action.condition}</td>
                </tr>
                <tr id={detailId} className="crow-matrix-details" hidden={!isOpen}>
                  <td colSpan={roles.length + 2}>
                    <dl>
                      <div><dt>Functions</dt><dd><FunctionNames names={action.functions} /></dd></div>
                      <div><dt>Who can call</dt><dd>{action.roles === roles ? 'Anyone' : action.roles.join(', ')}</dd></div>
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
        <span>— Unavailable</span>
      </div>
    </div>
  );
}
