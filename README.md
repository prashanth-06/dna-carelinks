# DNA Carelinks — Static Multi-Page Website

A hand-crafted, editorial healthcare operations website built strictly with **HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5.3 (CDN)**—with zero build tools, zero npm dependencies, and zero framework lock-in.

## How to Run
1. **Local preview:** Double-click `index.html` (or open `dna-carelinks/index.html` in Chrome, Edge, Firefox, or Safari). All navigation, interactive widgets, charts, and local photography work directly via `file://` without a local server or CORS issues.
2. **Static web hosting:** Upload the entire `dna-carelinks/` folder to any static host (Netlify, Cloudflare Pages, S3, Apache, Nginx, GitHub Pages).

## Folder Structure
- `index.html` + 16 inner pages (`about.html`, `services.html`, `rcm.html`, `rpm.html`, `ccm.html`, `telehealth.html`, `virtual-assistance.html`, `call-center.html`, `integrated-solutions.html`, `industries.html`, `technology.html`, `case-studies.html`, `contact.html`, `privacy.html`, `terms.html`, `404.html`)
- `css/` (`variables.css`, `base.css`, `components.css`, `pages.css`)
- `js/` (`main.js`, `helix.js`, `services.js`, `quiz.js`, `estimator.js`, `forms.js`)
- `partials/` (`header.html`, `footer.html` reference partials)
- `images/` (named photography slots)
- `favicon.svg`, `sitemap.xml`, `robots.txt`

## Pre-Launch Placeholder Checklist
Replace the following flagged items before publishing to production:

1. **Leadership Team (`index.html`, `about.html`):** Marked with `<!-- replace with client team -->` — replace placeholder names, titles, bios, and portrait images (`images/team-1.jpg`, etc.).
2. **Verified Statistics (`index.html`):** Section 09 (`<!-- REPLACE WITH VERIFIED FIGURES -->`) — insert audited metrics only if and when verified by client data.
3. **Case Studies (`index.html`, `case-studies.html`):** Marked with `<!-- Replace with verified, permissioned client data only. -->` and labelled `ILLUSTRATIVE EXAMPLE` — replace chart series in `js/estimator.js` with permissioned client data.
4. **Contact Details (`index.html`, `contact.html`, `partials/footer.html`):**
   - Email: `hello@dnacarelinks.example`
   - Phone: `+1 (555) 014-8820`
   - Office address: `400 Healthcare Commons, Suite 300`
   - WhatsApp number: `https://wa.me/15550148820`
5. **Form Endpoint (`js/forms.js`):** Search for `TODO:` in `js/forms.js` and connect Formspree, EmailJS, or your backend mailer endpoint.
6. **Logo & Canonical URLs (`index.html`, `sitemap.xml`):** Update `https://dnacarelinks.example/` in Open Graph meta tags, JSON-LD, `sitemap.xml`, and `robots.txt` to your production domain, and refine the inline SVG logo if you have a registered custom vector mark.
7. **Photos (`images/`):** Swap any photo by replacing the file with the same filename (`hero-coordinator.jpg`, `about-nurse-bp.jpg`, `rcm-billing.jpg`, `rpm-glucose.jpg`, `ccm-home.jpg`, `telehealth-video.jpg`, `reception.jpg`, `callcenter.jpg`, `industry-hospital.jpg`, `industry-lab.jpg`, `industry-homecare.jpg`, `industry-physician.jpg`) with zero code changes.
8. **Legal Pages (`privacy.html`, `terms.html`):** Marked with `<!-- FLAG FOR LEGAL REVIEW -->` — have healthcare legal counsel review and finalize Privacy Policy, HIPAA/BAA notices, and Terms of Use.
