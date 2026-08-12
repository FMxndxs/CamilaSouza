const CREDENTIALS = [
  "MÉTODO RENATA FRANÇA",
  "DRENAGEM LINFÁTICA",
  "PRÉ-OPERATÓRIO",
  "PÓS-OPERATÓRIO",
  "HOME SPA SJC",
  "PUPILA PREMIUM",
];

function CredentialTrack() {
  return (
    <div className="flex flex-none items-center">
      {CREDENTIALS.map((cred) => (
        <span key={cred} className="flex items-center">
          <span className="whitespace-nowrap px-6 font-body text-sm font-semibold uppercase tracking-[0.2em] text-cream-50">
            {cred}
          </span>
          <span className="text-caramel-500" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

export default function CredentialScroll() {
  return (
    <section className="overflow-hidden bg-forest-800 py-6">
      <div className="flex w-max animate-marquee">
        <CredentialTrack />
        <CredentialTrack />
      </div>
    </section>
  );
}
