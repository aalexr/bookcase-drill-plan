import { useMemo } from 'preact/hooks';
import { computePlan } from './geometry/plan';
import { useSettings } from './useSettings';
import { SettingsForm } from './components/SettingsForm';
import { PanelSheet } from './components/PanelSheet';
import { CutList, Hardware, Legend, Overview, Tips } from './components/Sections';

export function App() {
  const { settings, raw, setNumber, commitNumber, setChoice, reset } = useSettings();
  const plan = useMemo(() => computePlan(settings), [settings]);

  return (
    <div class="wrap">
      <header>
        <div class="eyebrow">32 mm system · all dimensions in mm</div>
        <h1>Bookcase Drill Plan</h1>
        <p>Enter the outside size of your bookcase and the board you are using. You get a cut list and a drawing for every panel showing where each hole goes, how wide it is and how deep to drill it.</p>
      </header>

      <div class="layout">
        <SettingsForm
          settings={settings}
          raw={raw}
          setNumber={setNumber}
          commitNumber={commitNumber}
          setChoice={setChoice}
          reset={reset}
        />
        <main class="content">
          <Overview plan={plan} />
          <CutList plan={plan} />
          <Legend plan={plan} />
          {plan.panels.map(p => <PanelSheet key={p.key} panel={p} plan={plan} />)}
          <Hardware plan={plan} />
          <Tips plan={plan} />
        </main>
      </div>
    </div>
  );
}
