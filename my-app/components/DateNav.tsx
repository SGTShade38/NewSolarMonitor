import Link from "next/link";
import { shiftDate } from "@/lib/dates";

const STEPS = [
  { label: "« Rotation", days: -27 },
  { label: "‹ Week", days: -7 },
  { label: "‹ Day", days: -1 },
  { label: "Today", days: 0 },
  { label: "Day ›", days: 1 },
  { label: "Week ›", days: 7 },
  { label: "Rotation »", days: 27 },
];

export default function DateNav({ date, tab, today }: { date: string; tab: string, today:string }) {

  return (
    <nav className="date-nav">
      {STEPS.map(({ label, days }) => {
        const target = days === 0 ? today : shiftDate(date, days);
        const disabled = days === 0 ? date === today : target > today;
        const query = days === 0 ? { tab } : { date: target, tab };

        return disabled ? (
          <span key={label} className="disabled">{label}</span>
        ) : (
          <Link key={label} href={{ pathname: "/", query }}
                className={days === 0 ? "today" : ""}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}