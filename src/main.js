import '@fontsource-variable/onest';
import './styles/main.scss';
import { initLanguage } from './modules/language';
import { initNavigation } from './modules/navigation';
import { initScrollEffects } from './modules/scroll-effects';
import { initGlass } from './modules/glass';

initLanguage();
initNavigation();

const dots = document.querySelector('.metric__dots');
const fragment = document.createDocumentFragment();
for (let index = 0; index < 100; index += 1) {
  fragment.append(document.createElement('span'));
}
dots.append(fragment);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
initScrollEffects(reducedMotion);
initGlass(reducedMotion);
document.querySelector('#year').textContent = new Date().getFullYear();
