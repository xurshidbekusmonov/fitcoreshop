import RussianLocaleSync from "@/components/RussianLocaleSync";

export default function RussianLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ru" className="contents">
      <RussianLocaleSync />
      {children}
    </div>
  );
}
