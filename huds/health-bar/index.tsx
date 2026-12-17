// A HUD is an ordinary React component. / Un HUD est un composant React ordinaire.
// Its parts come from the GripForge styleguide first; write your own only for what it does not draw.
// Ses éléments viennent d'abord du styleguide GripForge ; n'écrivez le vôtre que pour ce qu'il ne dessine pas.
import { GFButton, GFMeter } from '@gripforgeai/styleguide';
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
  // data-gf-id : a stable name per notable element, for the studio. Put it on an element of yours, around the component.
  // data-gf-id : un nom stable par élément, pour le studio. Posez-le sur un élément à vous, autour du composant.
  return (
    <section data-gf-id="panel" className={`health health-${config.position}`} style={{ ['--health-size' as string]: config.size, ['--health-color' as string]: config.color }}>
      <div data-gf-id="meter">
        <GFMeter
          label={t(config.label)}
          icon={<Heart size="1.8em" fill="currentColor" />}
          tone="danger"
          value={values.health}
          max={values.max}
          critical={0.25}
          showValue
        />
      </div>
      {values.potions > 0 ? (
        <div data-gf-id="drink">
          <GFButton color="primary" onClick={() => trigger('drink')}>{t('drink', { count: values.potions })}</GFButton>
        </div>
      ) : null}
    </section>
  );
}
