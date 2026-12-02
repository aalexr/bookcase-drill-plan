import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type {
  CamDistance,
  DoorCount,
  DoorHeight,
  Joint,
  NumericSetting,
  Settings,
  BackPanel,
} from '../geometry/types';
import { useI18n } from '../i18n/context';

interface Props {
  settings: Settings;
  raw: Record<NumericSetting, string>;
  setNumber: (k: NumericSetting, value: string) => void;
  commitNumber: (k: NumericSetting) => void;
  setChoice: <
    K extends 'joint' | 'B' | 'pins' | 'back' | 'doors' | 'doorHeight',
  >(
    k: K,
    value: Settings[K],
  ) => void;
  reset: () => void;
}

function Group({
  title,
  children,
}: {
  title: string;
  children: ComponentChildren;
}) {
  return (
    <div class="group">
      <div class="group-title">{title}</div>
      {children}
    </div>
  );
}

function FoldGroup({
  title,
  children,
}: {
  title: string;
  children: ComponentChildren;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details class="group-fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary class="group-title">{title}</summary>
      <div class="group">{children}</div>
    </details>
  );
}

export function SettingsForm({
  settings,
  raw,
  setNumber,
  commitNumber,
  setChoice,
  reset,
}: Props) {
  const { m } = useI18n();
  const f = m.form;
  const num = (k: NumericSetting, label: string, unit?: string) => {
    const id = 'in-' + k;
    const input = (
      <input
        id={id}
        type="number"
        step={1}
        inputMode="numeric"
        value={raw[k]}
        onInput={(e) => setNumber(k, e.currentTarget.value)}
        onBlur={() => commitNumber(k)}
      />
    );
    return (
      <div class="field">
        <label for={id}>{label}</label>
        {unit ? (
          <div class="unit-input">
            {input}
            <span>{unit}</span>
          </div>
        ) : (
          input
        )}
      </div>
    );
  };

  return (
    <form
      class="controls"
      autocomplete="off"
      onSubmit={(e) => e.preventDefault()}
    >
      <Group title={f.outside}>
        {num('W', f.width, 'mm')}
        {num('H', f.height, 'mm')}
        {num('D', f.depth, 'mm')}
      </Group>
      <Group title={f.board}>{num('T', f.thickness, 'mm')}</Group>
      <Group title={f.shelves}>
        {num('F', f.fixed)}
        {num('A', f.adjustable)}
        <label class="check" for="in-pins">
          <input
            id="in-pins"
            type="checkbox"
            checked={settings.pins}
            onChange={(e) => setChoice('pins', e.currentTarget.checked)}
          />{' '}
          {f.drillPins}
        </label>
        <p class="hint">{f.shelvesHint}</p>
      </Group>
      <Group title={f.joints}>
        <div class="field wide">
          <label for="in-joint">{f.connectWith}</label>
          <select
            id="in-joint"
            value={settings.joint}
            onChange={(e) => setChoice('joint', e.currentTarget.value as Joint)}
          >
            <option value="cam">{f.joint.cam}</option>
            <option value="dowel">{f.joint.dowel}</option>
            <option value="screw">{f.joint.screw}</option>
          </select>
        </div>
        {settings.joint === 'cam' && (
          <div class="field">
            <label for="in-B">{f.camDistance}</label>
            <select
              id="in-B"
              value={String(settings.B)}
              onChange={(e) =>
                setChoice('B', Number(e.currentTarget.value) as CamDistance)
              }
            >
              <option value="34">34 mm</option>
              <option value="24">24 mm</option>
            </select>
          </div>
        )}
      </Group>
      <FoldGroup title={f.back}>
        <div class="field wide">
          <label for="in-back">{f.backPanel}</label>
          <select
            id="in-back"
            value={settings.back}
            onChange={(e) =>
              setChoice('back', e.currentTarget.value as BackPanel)
            }
          >
            <option value="nailed">{f.backNailed}</option>
            <option value="groove">{f.backGroove}</option>
            <option value="none">{f.backNone}</option>
          </select>
        </div>
      </FoldGroup>
      <FoldGroup title={f.plinth}>
        {num('P', f.plinthHeight, 'mm')}
        <p class="hint">{f.plinthHint}</p>
      </FoldGroup>
      <FoldGroup title={f.doors}>
        <div class="field">
          <label for="in-doors">{f.doorCount}</label>
          <select
            id="in-doors"
            value={String(settings.doors)}
            onChange={(e) =>
              setChoice('doors', Number(e.currentTarget.value) as DoorCount)
            }
          >
            <option value="0">{f.doorOptions[0]}</option>
            <option value="1">{f.doorOptions[1]}</option>
            <option value="2">{f.doorOptions[2]}</option>
          </select>
        </div>
        {settings.doors > 0 && (
          <div class="field wide">
            <label for="in-doorHeight">{f.doorHeight}</label>
            <select
              id="in-doorHeight"
              value={settings.doorHeight}
              onChange={(e) =>
                setChoice('doorHeight', e.currentTarget.value as DoorHeight)
              }
            >
              <option value="full">{f.doorFull}</option>
              <option value="lower">{f.doorLower}</option>
            </select>
          </div>
        )}
        {settings.doors > 0 && <p class="hint">{f.doorsHint}</p>}
      </FoldGroup>
      <button type="button" onClick={reset}>
        {f.reset}
      </button>
    </form>
  );
}
