import { Link } from 'react-router-dom';
import Brand from '@/components/layout/Brand';

export default function Footer() {
  return (
    <footer className="bg-navy py-12 text-paper">
      <div className="page-width">
        <div className="grid gap-10 border-b border-paper/15 pb-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Brand light />
            <p className="mt-5 text-sm text-paper/70">Banking Beyond Boundaries.</p>
          </div>
          {[
            {
              title: 'Explore',
              links: [
                ['Personal Banking', '/services/personal-banking'],
                ['Business Banking', '/services/business-banking'],
                ['Savings', '/services/savings'],
              ],
            },
            {
              title: 'Here to help',
              links: [
                ['Contact & Support', '/contact'],
                ['Security Center', '/security'],
                ['Frequently Asked Questions', '/#faq'],
              ],
            },
            {
              title: 'Aurevia',
              links: [
                ['About Us', '/about'],
                ['Digital Banking', '/services/digital-banking'],
                ['Staff Portal', '/admin'],
              ],
            },
          ].map((group) => (
            <div key={group.title}>
              <h3 className="mb-4 text-sm font-semibold">{group.title}</h3>
              {group.links.map(([name, path]) => (
                <Link key={name} to={path} className="block py-2 text-xs text-paper/70">
                  {name}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-4 pt-6 text-[11px] text-paper/70">
          <span>© {new Date().getFullYear()} Aurevia National Bank. All rights reserved.</span>
          <div className="flex gap-5">
            <Link to="/legal/privacy">Privacy</Link>
            <Link to="/legal/terms">Terms of Service</Link>
            <Link to="/legal/accessibility">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
