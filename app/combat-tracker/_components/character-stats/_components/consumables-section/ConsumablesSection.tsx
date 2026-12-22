import Tile from "@/app/_components/_basics/tile/Tile";
import { translate } from "@/app/_dictionaries/dictionnary";
import { CombatConsumable } from "@/app/_lib/types/combat-consumable.type";
import ConsumableChip from "@/app/combat-tracker/_components/_shared/consumable-chip/ConsumableChip";
import styles from "../../character-stats.module.scss";

type ConsumablesSectionProps = {
  consumables?: CombatConsumable[];
  onChange: (consumables: CombatConsumable[]) => void;
};

/**
 * The consumables of the character, as chips whose quantity can be changed,
 * e.g. a potion drunk during the fight, or removed. Hidden when empty
 */
const ConsumablesSection = ({
  consumables = [],
  onChange,
}: ConsumablesSectionProps) => {
  if (consumables.length === 0) {
    return null;
  }

  return (
    <Tile
      title={translate("stats.consumables", "combatTracker")}
      data-testid="character-consumables"
    >
      <ul className={styles["character-stats__chips"]}>
        {consumables.map((consumable, index) => (
          <li key={`${consumable.label}-${index}`}>
            <ConsumableChip
              consumable={consumable}
              onQuantityChange={(quantity) =>
                onChange(
                  consumables.map((own, i) =>
                    i === index ? { ...own, quantity } : own,
                  ),
                )
              }
              onRemove={() =>
                onChange(consumables.filter((_, i) => i !== index))
              }
            />
          </li>
        ))}
      </ul>
    </Tile>
  );
};

export default ConsumablesSection;
