export function ExampleFlow({ steps, label }: { steps: string[]; label: string }) {
  return (
    <ol className="example-flow" aria-label={label}>
      {steps.map(step => <li key={step}>{step}</li>)}
    </ol>
  );
}
