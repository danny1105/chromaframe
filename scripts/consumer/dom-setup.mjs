// Installs a jsdom window as the global DOM. It must be the FIRST import of a test: React Aria and ChromaFrame read `document` when they load.
import { JSDOM } from 'jsdom';

export const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', pretendToBeVisual: true });
const { window } = dom;
// jsdom's own DOM classes replace Node's (Event, EventTarget, FormData, Blob and File must match the elements that use them).
const globals = Object.getOwnPropertyNames(window).filter((k) => /^(HTML|SVG|DOM|CSS)|^(Node|Element|Document|Event|UIEvent|MouseEvent|KeyboardEvent|FocusEvent|InputEvent|CustomEvent|EventTarget|FormData|Blob|File|Text|Range|Selection|ShadowRoot|Attr|NodeList|MutationObserver|getComputedStyle)/.test(k));
for (const key of ['window', 'document', 'navigator', 'requestAnimationFrame', 'cancelAnimationFrame', ...globals]) Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true });
window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
Element.prototype.scrollIntoView ??= () => {}; Element.prototype.scrollTo ??= () => {}; // jsdom has neither; React Aria scrolls the selected option into view
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
