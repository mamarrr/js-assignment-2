import './styles/main.css';
import { App } from './ui/app';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('App root element #app was not found.');
}

const app = new App(root);
void app.init();

