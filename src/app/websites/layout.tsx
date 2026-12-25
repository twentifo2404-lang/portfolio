import "./websites.css";

/** Everything under /websites scrolls the document, unlike the portfolio's locked desktop. See websites.css. */
export default function WebsitesLayout({ children }: { children: React.ReactNode }) {
  return <div className="sx-doc">{children}</div>;
}
