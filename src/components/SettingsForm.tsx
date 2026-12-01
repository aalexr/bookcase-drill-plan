import type { ComponentChildren } from 'preact';
import type { CamDistance, Joint, NumericSetting, Settings, BackPanel } from '../geometry/types';

interface Props {
  settings: Settings;
  raw: Record<NumericSetting, string>;
  setNumber: (k: NumericSetting, value: string) => void;
  commitNumber: (k: NumericSetting) => void;
  setChoice: <K extends 'joint' | 'B' | 'pins' | 'back'>(k: K, value: Settings[K]) => void;
  reset: () => void;
}

function Group({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <div class="group">
      <div class="group-title">{title}</div>
      {children}
    </div>
  );
}

export function SettingsForm({ settings, raw, setNumber, commitNumber, setChoice, reset }: Props) {
  const num = (k: NumericSetting, label: string, unit?: string) => {
    const id = 'in-' + k;
    const input = (
      <input
        id={id}
        type="number"
        step={1}
        inputMode="numeric"
        value={raw[k]}
        onInput={e => setNumber(k, e.currentTarget.value)}
        onBlur={() => commitNumber(k)}
      />
    );
    return (
      <div class="field">
        <label for={id}>{label}</label>
        {unit ? <div class="unit-input">{input}<span>{unit}</span></div> : input}
      </div>
    );
  };

  return (
    <form class="controls" autocomplete="off" onSubmit={e => e.preventDefault()}>
      <Group title="Outside size">
        {num('W', 'Width', 'mm')}
        {num('H', 'Height', 'mm')}
        {num('D', 'Depth', 'mm')}
      </Group>
      <Group title="Board">
        {num('T', 'Thickness', 'mm')}
      </Group>
      <Group title="Shelves">
        {num('F', 'Fixed shelves')}
        {num('A', 'Adjustable shelves')}
        <label class="check" for="in-pins">
          <input id="in-pins" type="checkbox" checked={settings.pins} onChange={e => setChoice('pins', e.currentTarget.checked)} />
          {' '}Drill shelf-pin holes
        </label>
        <p class="hint">Fixed shelves are screwed in like the top and bottom and stiffen the case. Adjustable shelves rest on pins.</p>
      </Group>
      <Group title="Joints">
        <div class="field wide">
          <label for="in-joint">Connect panels with</label>
          <select id="in-joint" value={settings.joint} onChange={e => setChoice('joint', e.currentTarget.value as Joint)}>
            <option value="cam">Cam locks + dowels (flat-pack)</option>
            <option value="dowel">Dowels only (glued)</option>
            <option value="screw">Confirmat screws</option>
          </select>
        </div>
        {settings.joint === 'cam' && (
          <div class="field">
            <label for="in-B">Cam distance from end</label>
            <select id="in-B" value={String(settings.B)} onChange={e => setChoice('B', Number(e.currentTarget.value) as CamDistance)}>
              <option value="34">34 mm</option>
              <option value="24">24 mm</option>
            </select>
          </div>
        )}
      </Group>
      <Group title="Back">
        <div class="field wide">
          <label for="in-back">Back panel</label>
          <select id="in-back" value={settings.back} onChange={e => setChoice('back', e.currentTarget.value as BackPanel)}>
            <option value="nailed">3 mm hardboard, nailed on</option>
            <option value="none">No back panel</option>
          </select>
        </div>
      </Group>
      <button type="button" onClick={reset}>Reset to example</button>
    </form>
  );
}
