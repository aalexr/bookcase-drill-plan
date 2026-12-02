import { useMemo } from 'preact/hooks';
import { computePlan } from './geometry/plan';
import { useSettings } from './useSettings';
import { useI18n } from './i18n/context';
import { LANGS, MESSAGES, settingsSummary } from './i18n/text';
import { printPlan } from './print';
import { SettingsForm } from './components/SettingsForm';
import { PanelSheet } from './components/PanelSheet';
import {
  CutList,
  Hardware,
  Legend,
  Overview,
  Tips,
} from './components/Sections';
import { Printer } from 'lucide-preact';

function LanguageSwitch() {
  const { lang, setLang, m } = useI18n();
  return (
    <div
      class="lang-switch no-print"
      role="group"
      aria-label={m.header.language}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === lang}
          title={MESSAGES[l].langName}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function App() {
  const i18n = useI18n();
  const { m, lang } = i18n;
  const { settings, raw, setNumber, commitNumber, setChoice, reset } =
    useSettings();
  const plan = useMemo(() => computePlan(settings), [settings]);

  return (
    <div class="wrap">
      <header>
        <h1>{m.header.title}</h1>
        <LanguageSwitch />
        <div class="header-actions no-print">
          <button
            type="button"
            class="primary icon"
            onClick={() => printPlan()}
            aria-label={m.header.print}
            title={m.header.print}
          >
            <Printer size={16} aria-hidden="true" />
          </button>
        </div>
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
          <div class="print-summary">
            <strong>{m.header.title}</strong> ·{' '}
            {m.print.printed(
              new Date().toLocaleDateString(
                { en: 'en-GB', de: 'de-DE', ru: 'ru-RU' }[lang],
              ),
            )}
            <div>{settingsSummary(i18n, settings, plan.doors).join(' · ')}</div>
          </div>
          <Overview plan={plan} />
          <CutList plan={plan} />
          <Legend plan={plan} />
          {plan.panels.map((p) => (
            <PanelSheet key={p.key} panel={p} plan={plan} />
          ))}
          <Hardware plan={plan} />
          <Tips plan={plan} />
        </main>
      </div>
    </div>
  );
}
