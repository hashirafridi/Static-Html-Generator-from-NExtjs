/**
 * Site footer copied from index.html (EF:FOOTER:START … END)
 * so static city HTML pages ship with the same footer.
 */
export default function SiteFooter() {
  return (
    <div
      className="ef-site-shell ef-site-shell--footer"
      data-ef-site-shell="footer"
    >
      <footer className="ef-site-footer">
        <div className="ef-site-footer__inner">
          <div className="ef-site-footer__grid">
            <div className="ef-site-footer__col">
              <h6 className="ef-site-footer__heading">About Us</h6>
              <p className="ef-site-footer__text">
                Engine Finders is the UK&apos;s top price comparison website for
                Used &amp; Reconditioned Car Engines. We can help you save up to
                60% on engine replacement cost by instantly connecting you with
                hundreds of verified suppliers nationwide.
              </p>
            </div>

            <div className="ef-site-footer__col ef-site-footer__col--links">
              <h6 className="ef-site-footer__heading">Quick Links</h6>
              <ul className="ef-site-footer__list">
                <li>
                  <a href="/blog">Blog</a>
                </li>
                <li>
                  <a href="/reviews">Reviews</a>
                </li>
                <li>
                  <a href="/sitemap">Sitemap</a>
                </li>
                <li>
                  <a href="/faq">Frequently Asked Questions</a>
                </li>
                <li>
                  <a href="/newsletter">Newsletter</a>
                </li>
                <li>
                  <a href="/how-engine-finders-works">How EngineFinders Works</a>
                </li>
                <li>
                  <a href="/supplier-standards-and-vetting">
                    Supplier Standards
                  </a>
                </li>
              </ul>
            </div>

            <div className="ef-site-footer__col ef-site-footer__col--contact">
              <h6 className="ef-site-footer__heading">Contact Us</h6>
              <p className="ef-site-footer__contact">
                <i className="fa fa-envelope" aria-hidden="true" />
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=Info@enginefinders.co.uk"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="get in touch with us via email"
                >
                  Info@enginefinders.co.uk
                </a>
              </p>
              <p className="ef-site-footer__contact">
                <i className="fa-solid fa-phone" aria-hidden="true" />
                <a href="tel:+442034884649" aria-label="Call Us now">
                  020 3488 4649
                </a>
              </p>
              <p className="ef-site-footer__contact">
                <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                <a
                  href="https://wa.me/447311343662"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get in touch through Whatsapp Now"
                >
                  07311 343662
                </a>
              </p>
              <div className="ef-site-footer__contact">
                <i className="fa-regular fa-comments" aria-hidden="true" />
                <a href="/contact-us">Contact us</a>
              </div>
              <div className="ef-site-footer__contact">
                <i className="fa-solid fa-headset" aria-hidden="true" />
                <a href="/live-chat">Live Chat</a>
              </div>
            </div>

            <div className="ef-site-footer__col ef-site-footer__col--links">
              <h6 className="ef-site-footer__heading">Legal</h6>
              <ul className="ef-site-footer__list">
                <li>
                  <a href="/about-us">About Us</a>
                </li>
                <li>
                  <a href="/privacy-policy">Privacy Policy</a>
                </li>
                <li>
                  <a href="/terms-and-condition">Terms &amp; Conditions</a>
                </li>
                <li>
                  <a href="/cookies-policy">Cookies Policy</a>
                </li>
                <li>
                  <a href="/legal-disclaimer">Legal Disclaimers</a>
                </li>
                <li>
                  <a href="/data-handling-policy">Data Handling Policy</a>
                </li>
                <li>
                  <a href="/complaints-procedure">Complaints Procedure</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="ef-site-footer__bottom">
          <div className="ef-site-footer__social">
            <a
              href="https://www.facebook.com/EngineFinders"
              aria-label="Facebook"
            >
              <i className="fab fa-facebook-f" aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/enginefinders/"
              aria-label="Instagram"
            >
              <i className="fab fa-instagram" aria-hidden="true" />
            </a>
            <a href="https://x.com/enginefinders" aria-label="X eg twitter">
              <i className="fa-brands fa-x-twitter" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/company/engine-finders/"
              aria-label="Linkedin"
            >
              <i className="fab fa-linkedin-in" aria-hidden="true" />
            </a>
            <a
              href="https://www.youtube.com/@EngineFinders"
              aria-label="Youtube"
            >
              <i className="fa-brands fa-youtube" aria-hidden="true" />
            </a>
            <a
              href="https://www.tiktok.com/@enginefinders"
              aria-label="TikTok"
            >
              <i className="fa-brands fa-tiktok" aria-hidden="true" />
            </a>
          </div>
          <p className="ef-site-footer__copy">
            © 2026 Engine Finders. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
