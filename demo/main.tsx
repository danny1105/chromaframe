import { createRoot } from 'react-dom/client';
import '../dist/tokens.css';
import '../dist/styles.css';
import '../dist/themes/pitlane.css';
import '../dist/themes/meadowlight.css';
import './generated/demo-cool.css';
import './generated/demo-warm.css';
import './playground.css';
import { mountLab } from './lab.js';
import { Playground } from './playground.js';

// Development playground (not packaged). `#lab...` opens the temporary layer lab; any other hash selects a section.
const root = createRoot(document.getElementById('root')!);
if (location.hash.startsWith('#lab')) mountLab(root, location.hash);
else root.render(<Playground />);
