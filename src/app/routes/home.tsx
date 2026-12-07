const links = [
  ["/screen", "الشاشة الكبيرة"],
  ["/join", "انضم كمشترك"],
  ["/operator", "لوحة المشغّل"],
];

export function HomeRoute() {
  return (
    <main className="min-h-full grid place-items-center p-6">
      <nav className="flex flex-col gap-3 text-center">
        <h1 className="text-4xl font-bold mb-4">ميزان</h1>
        {links.map(([href, label]) => (
          <a key={href} href={href} className="underline underline-offset-4">{label}</a>
        ))}
      </nav>
    </main>
  );
}
