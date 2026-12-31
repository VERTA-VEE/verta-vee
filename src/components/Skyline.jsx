// The row of books along the bottom of the landing page hero (colours follow the theme).
const W = [34, 28, 40, 30, 36, 26, 42, 32, 38, 29];
const H = [78, 104, 66, 96, 58, 112, 84, 70, 100, 62, 92, 74];

export default function Skyline() {
  const books = [];
  for (let x = 0, i = 0; x < 1440; i += 1) {
    const w = W[i % 10]; const h = H[(i * 5) % 12]; const y = 130 - h;
    books.push(
      <g key={i} style={{ '--i': i }}>
        <rect className={`bk b${i % 3}`} x={x} y={y} width={w} height={h} rx="3" />
        <rect className={`bd s${i % 3}`} x={x + 4} y={y + 10} width={w - 8} height="6" />
        <rect className={`bd s${(i + 1) % 3}`} x={x + 4} y={y + 24} width={w - 8} height="3" />
      </g>
    );
    x += w + 2;
  }
  return <svg className="skyline" viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{books}</svg>;
}
