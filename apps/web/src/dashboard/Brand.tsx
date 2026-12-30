export const Brand = () => <div className="brand">
  <div className="traces" aria-hidden="true">
    <svg viewBox="0 0 560 100" fill="none">
      <defs>
        <linearGradient id="copper"><stop stopColor="currentColor" stopOpacity="0"/><stop offset="1" stopColor="currentColor"/></linearGradient>
        <g id="tracks" stroke="url(#copper)" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M22 51H250M55 27H150L162 39H250M109 5H180L202 27H250M0 85H126L149 62H250M128 95H187L208 74H250"/>
          <g stroke="currentColor" fill="var(--page)">
            <circle cx="150" cy="27" r="3"/><circle cx="187" cy="95" r="3"/><circle cx="112" cy="51" r="3"/>
          </g>
          <circle cx="202" cy="27" r="3" fill="var(--gold)" stroke="none"/>
        </g>
      </defs>
      <use href="#tracks"/><use href="#tracks" transform="rotate(180 280 50)"/>
    </svg>
    <img src="/icon.svg" width="68" height="68" alt="" />
  </div>
  <h1>Galvanica</h1>
</div>
