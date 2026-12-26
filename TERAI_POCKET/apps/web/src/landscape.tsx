export function Landscape() {
  return (
    <div aria-hidden="true" className="landscape">
      <span className="sun" />
      <span className="summits" />
      <span className="foothills" />
      <svg
        className="birds"
        viewBox="0 0 100 50"
        fill="none"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M6 41q7 0 11 6 4-7 12-7M35 23q9 0 14 7 5-7 14-8M70 7q6 0 10 5 5-6 12-6" />
      </svg>
    </div>
  );
}
