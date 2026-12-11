import { onLinkClick } from './router.js';

// A real <a href>, with client-side navigation for ordinary clicks.
export default function A({ href, children, ...rest }) {
  return <a href={href} onClick={onLinkClick} {...rest}>{children}</a>;
}
