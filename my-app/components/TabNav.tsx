import Link from "next/link";

export default function TabNav({
  tabs,
  selected,
  date,
}: {
  tabs: string[];
  selected: string;
  date: string;
}) {
  return (
    <nav className="navigation">
      {tabs.map((tab) => (
        <Link
          key={tab}
          href={{ pathname: "/", query: { date, tab } }}
          className={tab === selected ? "active" : ""}
          aria-current={tab === selected ? "page" : undefined}
        >
          {tab}
        </Link>
      ))}
    </nav>
  );
}
