export function VerifyRoute({ id }: { id: string }) {
  return (
    <main className="min-h-full grid place-items-center p-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold">التحقق من شهادة الانقطاع</h1>
        <p className="mt-2 opacity-70" dir="ltr">{id}</p>
      </div>
    </main>
  );
}
