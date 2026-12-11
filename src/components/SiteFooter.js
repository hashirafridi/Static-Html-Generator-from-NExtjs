/**
 * Simple site footer — About / Privacy / Contact / Legal + copyright.
 */
export default function SiteFooter() {
  return (
    <div
      className="ef-site-shell ef-site-shell--footer"
      data-ef-site-shell="footer"
    >
      <footer className="ef-site-footer">
        <div className="ef-site-footer__inner">
          <nav className="ef-site-footer__nav" aria-label="Footer">
            <a href="/about-us">About Us</a>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/contact-us">Contact Us</a>
            <a href="/legal-disclaimer">Legal Disclaimer</a>
          </nav>
        </div>

        <div className="ef-site-footer__bottom">
          <p className="ef-site-footer__copy">
            © 2026 Engine Finders. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
