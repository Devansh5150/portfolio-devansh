import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PHOTO_URL, RESUME_URL } from '../data/links';

interface NavigationProps {
  activeSection: string;
}

const navItems = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'hackathons', label: 'Recognition' },
  { id: 'contact', label: 'Contact' },
];

const Navigation = ({ activeSection }: NavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const links = navItems.map((item) => (
    <a
      key={item.id}
      href={`#${item.id}`}
      onClick={() => setIsOpen(false)}
      aria-current={activeSection === item.id ? 'location' : undefined}
      className="border-[3px] border-transparent px-2 py-1 font-bold text-fg hover:border-fg aria-[current]:border-fg aria-[current]:bg-[#ffdf1f]"
    >
      {item.label}
    </a>
  ));

  const resume = (
    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="text-link px-2 py-1">
      Resume
    </a>
  );

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b-4 border-fg bg-white text-fg" aria-label="Main">
      <div className="shell flex h-16 items-center justify-between">
        <a href="#home" className="flex items-center gap-3 text-lg font-bold text-fg">
          <img src={PHOTO_URL} alt="" className="h-10 w-10 border-[3px] border-fg object-cover" />
          Devansh Datta
        </a>
        <div className="hidden items-center gap-2 lg:flex">
          {links}
          {resume}
        </div>
        <button
          type="button"
          className="-mr-2 p-2 text-fg lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {isOpen && (
        <div id="mobile-menu" className="shell flex flex-col items-start gap-1 border-t-4 border-fg pb-6 pt-3 text-lg lg:hidden">
          {links}
          {resume}
        </div>
      )}
    </nav>
  );
};

export default Navigation;
