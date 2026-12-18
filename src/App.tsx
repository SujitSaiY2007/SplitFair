import { useEffect, useMemo, useState } from 'react';
import { addExpense, addPerson, removeExpense, type Expense, type Group, type SplitMode } from './lib/group';
import { formatMoney, parseAmount } from './lib/money';
import { balances, isSettled, SETTLED_MESSAGE, settle } from './lib/settle';
import { splitEqual, splitExact, splitPercent, splitShares, type Shares } from './lib/split';
import { loadGroup, saveGroup } from './lib/storage';
import { summaryText } from './lib/summary';

const newId = () => Math.random().toString(36).slice(2, 10);

const MODES: { value: SplitMode; label: string; hint: string }[] = [
  { value: 'equal', label: 'Equally', hint: 'Everyone ticked pays the same, to the cent.' },
  { value: 'shares', label: 'By shares', hint: 'Shares like 2 : 1 for someone who had twice as much.' },
  { value: 'exact', label: 'Exact amounts', hint: 'Type what each person owes. It must add up.' },
  { value: 'percent', label: 'Percent', hint: 'Percentages must add up to 100.' },
];

export function App({ storage = window.localStorage }: { storage?: Storage }) {
  const [initial] = useState(() => loadGroup(storage));
  const [group, setGroup] = useState<Group>(initial.group);
  const [notice, setNotice] = useState<string | undefined>(initial.notice);

  useEffect(() => saveGroup(storage, group), [storage, group]);

  const bal = useMemo(() => balances(group), [group]);
  const payments = useMemo(() => settle(bal), [bal]);
  const name = (id: string) => group.people.find((p) => p.id === id)?.name ?? '?';

  return (
    <main className="app">
      <header>
        <h1>SplitFair</h1>
        <p className="tagline">Split group bills fairly, down to the last cent.</p>
      </header>
      {notice && (
        <p role="status" className="notice">
          {notice} <button onClick={() => setNotice(undefined)}>Dismiss</button>
        </p>
      )}
      <People group={group} onChange={setGroup} />
      {group.people.length >= 2 && <ExpenseForm group={group} onAdd={(e) => setGroup(addExpense(group, e))} />}
      {group.expenses.length > 0 && (
        <section className="card">
          <h2>Expenses</h2>
          <ul className="expenses">
            {group.expenses.map((e) => (
              <li key={e.id}>
                <span>
                  <strong>{e.description || 'Expense'}</strong> paid by {name(e.paidBy)}
                </span>
                <span className="amount">{formatMoney(e.amount)}</span>
                <button aria-label={`Remove ${e.description || 'expense'}`} onClick={() => setGroup(removeExpense(group, e.id))}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {group.people.length > 0 && (
        <section className="card">
          <h2>Settle up</h2>
          <ul className="balances">
            {group.people.map((p) => (
              <li key={p.id}>
                {p.name}
                <span className={(bal[p.id] ?? 0) < 0 ? 'owes' : 'owed'}>{formatMoney(bal[p.id] ?? 0)}</span>
              </li>
            ))}
          </ul>
          {isSettled(bal) ? (
            <p className="settled">{SETTLED_MESSAGE}</p>
          ) : (
            <>
              <ol className="payments">
                {payments.map((p, i) => (
                  <li key={i}>
                    {name(p.from)} pays {name(p.to)} <strong>{formatMoney(p.amount)}</strong>
                  </li>
                ))}
              </ol>
              <CopySummary text={summaryText(payments, group.people)} />
            </>
          )}
        </section>
      )}
    </main>
  );
}

function People({ group, onChange }: { group: Group; onChange: (g: Group) => void }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = addPerson(group, draft, newId());
    if (!r.ok) return setError(r.message);
    onChange(r.value);
    setDraft('');
    setError('');
  };
  return (
    <section className="card">
      <h2>People</h2>
      <ul className="chips">
        {group.people.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      <form onSubmit={submit} className="row">
        <label>
          <span className="sr">Name</span>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a name" />
        </label>
        <button type="submit">Add person</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}

function ExpenseForm({ group, onAdd }: { group: Group; onAdd: (e: Expense) => void }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(group.people[0]!.id);
  const [mode, setMode] = useState<SplitMode>('equal');
  const [included, setIncluded] = useState<Record<string, boolean>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const isIn = (id: string) => included[id] ?? true;

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const total = parseAmount(amount);
    if (!total.ok) return setError(total.message);
    const ids = group.people.map((p) => p.id).filter(isIn);
    if (ids.length === 0) return setError('Tick at least 1 person');
    let owed: Shares;
    if (mode === 'equal') {
      owed = splitEqual(total.value, ids);
    } else {
      const parsed: Shares = {};
      for (const id of ids) {
        const raw = values[id] ?? '';
        if (mode === 'exact') {
          const a = raw.trim() === '' ? { ok: true as const, value: 0 } : parseAmount(raw);
          if (!a.ok) return setError(a.message);
          parsed[id] = a.value;
        } else {
          const n = raw.trim() === '' ? 0 : Number(raw);
          if (!Number.isFinite(n) || n < 0) return setError('Use numbers of 0 or more');
          parsed[id] = n;
        }
      }
      const r =
        mode === 'shares' ? splitShares(total.value, parsed) : mode === 'exact' ? splitExact(total.value, parsed) : splitPercent(total.value, parsed);
      if (!r.ok) return setError(r.message);
      owed = r.value;
    }
    onAdd({ id: newId(), description: description.trim(), paidBy, amount: total.value, owed });
    setDescription('');
    setAmount('');
    setValues({});
    setError('');
  };

  return (
    <section className="card">
      <h2>Add an expense</h2>
      <form onSubmit={submit} className="expense-form">
        <label>
          What for
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Dinner" />
        </label>
        <label>
          Amount (₹)
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="1200.00" />
        </label>
        <label>
          Paid by
          <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {group.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="modes">
          <legend>Split</legend>
          {MODES.map((m) => (
            <label key={m.value} className={mode === m.value ? 'on' : ''}>
              <input type="radio" name="mode" value={m.value} checked={mode === m.value} onChange={() => setMode(m.value)} />
              {m.label}
            </label>
          ))}
          <p className="hint">{MODES.find((m) => m.value === mode)!.hint}</p>
        </fieldset>
        <ul className="who">
          {group.people.map((p) => (
            <li key={p.id}>
              <label>
                <input type="checkbox" checked={isIn(p.id)} onChange={(e) => setIncluded({ ...included, [p.id]: e.target.checked })} />
                {p.name}
              </label>
              {mode !== 'equal' && isIn(p.id) && (
                <input
                  aria-label={`${p.name} ${mode}`}
                  className="small"
                  value={values[p.id] ?? ''}
                  onChange={(e) => setValues({ ...values, [p.id]: e.target.value })}
                  inputMode="decimal"
                  placeholder={mode === 'shares' ? '1' : mode === 'percent' ? '%' : '₹'}
                />
              )}
            </li>
          ))}
        </ul>
        <button type="submit">Add expense</button>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
    </section>
  );
}

function CopySummary({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard?.writeText(text);
    setCopied(true);
  };
  return (
    <button className="copy" onClick={copy}>
      {copied ? 'Copied' : 'Copy summary for the group chat'}
    </button>
  );
}
