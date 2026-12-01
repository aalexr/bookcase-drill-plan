import { render } from 'preact';
import { App } from './App';
import { I18nProvider } from './i18n/context';
import './styles/fonts.css';
import './styles/app.css';

render(
  <I18nProvider>
    <App />
  </I18nProvider>,
  document.getElementById('app')!,
);
