import { useState } from 'react';
import { useI18n } from '../i18n/index.jsx';

// The doctor's list of possible conditions (decision support). Shown only on the doctor's screen. The first entry is open, because the doctor
// usually wants the leading reason at once; the rest open on a tap. Condition names follow the language the doctor picked; the clinical points
// (what fits, what argues against, what to ask or check) are in English.
export default function DifferentialCard({ differential: d }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(0);
  if (!d) return null;
  const name = (i) => i.name[lang] ?? i.name.en;

  const aiLine = !d.ai.configured ? t('dx.aiOff')
    : d.ai.pending ? t('dx.aiPending')
      : d.ai.used ? t('dx.aiUsed', { model: d.ai.model ?? '' })
        : t('dx.aiFailed');

  return (
    <section className="a-sec dx-card" aria-label={t('dx.title')}>
      <h3>{t('dx.title')}</h3>
      <p className="dx-caution" role="note">{t('dx.caution')}</p>
      {d.live && <p className="muted" role="status">{t('dx.live')}</p>}

      {d.items.length === 0
        ? <p className="muted">{t('dx.none')}</p>
        : (
          <ol className="dx-list">
            {d.items.map((i, n) => {
              const expanded = open === n;
              return (
                <li key={`${i.id ?? i.name.en}-${n}`} className={`dx-item conf-${i.confidence}${i.cantMiss ? ' is-cant-miss' : ''}`}>
                  <button type="button" className="dx-head" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : n)}>
                    <span className="dx-rank">{n + 1}</span>
                    <span className="dx-name">{name(i)}</span>
                    <span className="dx-chips">
                      {i.cantMiss && <span className="dx-chip chip-cant-miss">{t('dx.cantMiss')}</span>}
                      <span className={`dx-chip chip-${i.confidence}`}>{t(`dx.confidence.${i.confidence}`)}</span>
                      <span className="dx-chip chip-source">{t(`dx.source.${i.source}`)}</span>
                    </span>
                  </button>
                  {expanded && (
                    <div className="dx-body">
                      {i.supporting.length > 0 && (<><h4>{t('dx.fits')}</h4><ul>{i.supporting.map((s) => <li key={s}>{s}</li>)}</ul></>)}
                      {i.against.length > 0 && (<><h4>{t('dx.against')}</h4><ul>{i.against.map((s) => <li key={s}>{s}</li>)}</ul></>)}
                      {i.ask.length > 0 && (<><h4>{t('dx.ask')}</h4><ul>{i.ask.map((s) => <li key={s}>{s}</li>)}</ul></>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

      {d.note && <p className="muted small">{d.note}</p>}
      <p className="muted small">{aiLine} {t('dx.confidenceNote')} {t('dx.kbDraft')}</p>
    </section>
  );
}
