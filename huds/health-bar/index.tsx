// A HUD is an ordinary React component. / Un HUD est un composant React ordinaire.
import clsx from 'clsx';
import { Heart } from 'lucide-react';
import './style.css';

// What the game gives / Ce que le jeu donne :
//  - config  : settings of passport.json "props" / les réglages
//  - values  : live values of passport.json "values" / les valeurs du jeu, en direct
//  - t       : texts of i18n/<lang>.json / les textes traduits
//  - trigger : tells the game something happened / prévient le jeu
type Props = {
  config: { position: string; size: number; label: string; color: string };
  values: { health: number; max: number; potions: number };
  t: (key: string, values?: Record<string, unknown>) => string;
  trigger: (name: string) => void;
};

export function HealthBar({ config, values, t, trigger }: Props) {
  const ratio = Math.max(0, Math.min(1, values.health / (values.max || 1)));
  // data-gf-id : a stable name per notable element, for the studio / un nom stable par élément, pour le studio
  return (
    <section data-gf-id="panel" className={clsx('health', `health-${config.position}`, ratio < 0.25 && 'health-low')} style={{ ['--health-size' as string]: config.size, ['--health-color' as string]: config.color }}>
      <header data-gf-id="title" className="health-title">
        <Heart className="health-icon" aria-hidden />
        <span>{t(config.label)}</span>
        <strong data-gf-id="count">{Math.round(values.health)} / {values.max}</strong>
      </header>
      <div data-gf-id="track" className="health-track" role="progressbar" aria-valuenow={values.health} aria-valuemax={values.max} aria-label={t(config.label)}>
        <div data-gf-id="fill" className="health-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
      {values.potions > 0 ? (
        <button data-gf-id="drink" type="button" className="health-button" onClick={() => trigger('drink')}>
          {t('drink', { count: values.potions })}
        </button>
      ) : null}
    </section>
  );
}
