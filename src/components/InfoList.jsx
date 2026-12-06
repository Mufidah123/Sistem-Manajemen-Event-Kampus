// Daftar label kecil + nilai: items = [[label, nilai], ...]
export default function InfoList({ items }) {
  return (
    <ul className="grid gap-3">
      {items.map(([k, v]) => (
        <li key={k} className="flex flex-col">
          <span className="text-xs uppercase tracking-wider text-muted">{k}</span>
          {v}
        </li>
      ))}
    </ul>
  );
}
