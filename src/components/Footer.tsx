import { Link } from "react-router-dom";
import { GraduationCap, Github, Twitter, Linkedin, Youtube } from "lucide-react";

const footerLinks = {
  Subjects: [
    { label: "Data Structures", href: "/subjects/ds" },
    { label: "Algorithms", href: "/subjects/algo" },
    { label: "Operating Systems", href: "/subjects/os" },
    { label: "Database Systems", href: "/subjects/dbms" },
    { label: "Computer Networks", href: "/subjects/cn" },
  ],
  Resources: [
    { label: "Mock Tests", href: "/mock-tests" },
    { label: "Previous Papers", href: "/previous-papers" },
    { label: "Study Notes", href: "/notes" },
    { label: "Video Lectures", href: "/videos" },
    { label: "Discussion Forum", href: "/community" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Youtube, href: "#", label: "YouTube" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Github, href: "#", label: "GitHub" },
];

export function Footer() {
  return (
    <footer className="bg-foreground text-primary-foreground py-16">
      <div className="container">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">GATE Prep</span>
            </Link>
            <p className="text-primary-foreground/70 text-sm max-w-sm mb-6">
              Your comprehensive platform for GATE preparation. Practice, learn, 
              and excel with our curated resources and intelligent tools.
            </p>
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold mb-4">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-primary-foreground/60">
            © {new Date().getFullYear()} GATE Prep. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-primary-foreground/60">
            <Link to="/privacy" className="hover:text-primary-foreground transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-primary-foreground transition-colors">
              Terms
            </Link>
            <Link to="/sitemap" className="hover:text-primary-foreground transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
