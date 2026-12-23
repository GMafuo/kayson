/** POUM, lettre par lettre : chacune peut encaisser. */
export function Mot({ className = "" }: { className?: string }) {
  return (
    <p className={`pp-mot ${className}`} aria-hidden="true">
      {[..."POUM"].map((letter) => (
        <span key={letter}>{letter}</span>
      ))}
    </p>
  );
}
