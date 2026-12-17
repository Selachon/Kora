// Eyebrow meta line + display title + optional sub/right slot.
export default function PageHead({ eyebrow, title, sub, right }) {
  return (
    <div className="page__head fade-in">
      {eyebrow ? <p className="metaline mono-uppr">{eyebrow}</p> : null}
      <div className="page__head__row">
        <h1 className="page__title">{title}</h1>
        {right ? <div className="page__head__right">{right}</div> : null}
      </div>
      {sub ? <p className="page__sub">{sub}</p> : null}
    </div>
  );
}
