// Start here: one component, two inputs. / Commencez ici : un composant, deux entrées.
import { GFCard } from '@gripforgeai/styleguide';
import './style.css';

type Props = {
  config: { color: string };
  values: { score: number };
  t: (key: string, values?: Record<string, unknown>) => string;
};

export function MyHud({ config, values, t }: Props) {
  return (
    <div data-gf-id="panel" className="my-hud" style={{ ['--my-color' as string]: config.color }}>
      <GFCard title={t('score')}>
        <strong data-gf-id="score">{values.score}</strong>
      </GFCard>
    </div>
  );
}
