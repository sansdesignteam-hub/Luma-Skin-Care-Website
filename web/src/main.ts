import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/intro.css';
import { initNav } from './nav';
import { initHero } from './hero/hero';
import { runIntro } from './intro/intro';

initNav();
const hero = initHero(document.querySelector<HTMLElement>('.hero')!);
runIntro(hero);
