/**
 * Linha de crédito de uma foto de terceiros ("Foto: autor, licença"), com link para a
 * origem. Não renderiza nada para fotos próprias (sem crédito).
 */
export function PhotoCredit({
  credit,
  url,
  className = "",
  testId = "photo-credit",
}: {
  credit: string | null | undefined;
  url?: string | null;
  className?: string;
  testId?: string;
}) {
  if (!credit) return null;
  return (
    <p data-testid={testId} className={`text-xs ${className}`}>
      Foto:{" "}
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
          {credit}
        </a>
      ) : (
        credit
      )}
    </p>
  );
}
