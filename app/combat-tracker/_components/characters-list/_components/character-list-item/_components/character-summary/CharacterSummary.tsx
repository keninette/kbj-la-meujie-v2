import type { ReactNode } from "react";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import { translate } from "@/app/_dictionaries/dictionnary";
import { ABILITIES } from "@/app/_lib/enums/ability.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import { formatModifier } from "@/app/combat-tracker/_lib/ability.helper";
import { hasEnoughResources } from "@/app/combat-tracker/_lib/action-resource.helper";
import {
  ActionCostKind,
  getActionGroup,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import ActionChip from "@/app/combat-tracker/_components/_shared/action-chip/ActionChip";
import ConditionChip from "@/app/combat-tracker/_components/_shared/condition-chip/ConditionChip";
import PassiveChip from "@/app/combat-tracker/_components/_shared/passive-chip/PassiveChip";
import styles from "./character-summary.module.scss";

type CharacterSummaryProps = {
  character: CombatCharacter;
  "data-testid"?: string;
};

/**
 * What tells whether a character is hit or takes damage: its armor class,
 * saving throws, reactions, conditions and passives. The empty parts are
 * hidden.
 */
const CharacterSummary = ({
  character,
  "data-testid": dataTestId,
}: CharacterSummaryProps) => {
  const savingThrowAbilities = ABILITIES.filter(
    (ability) => typeof character.savingThrows?.[ability] === "number",
  );
  const chipLists: {
    id: string;
    title: string;
    chips: { key: string; chip: ReactNode }[];
  }[] = [
    {
      id: "reactions",
      title: translate("actions.group.reaction", "combatTracker"),
      chips: (character.actions ?? [])
        .filter((action) => getActionGroup(action) === ActionCostKind.REACTION)
        .map((action, index) => ({
          key: `${action.name}-${index}`,
          chip: (
            <ActionChip
              action={action}
              group={ActionCostKind.REACTION}
              isDisabled={
                !hasEnoughResources(action, character.actionResourcesLeft)
              }
              size={SizeEnum.S}
            />
          ),
        })),
    },
    {
      id: "conditions",
      title: translate("form.conditions", "combatTracker"),
      chips: (character.conditions ?? []).map((condition) => ({
        key: condition.id,
        chip: <ConditionChip condition={condition} size={SizeEnum.S} />,
      })),
    },
    {
      id: "passives",
      title: translate("stats.passives", "combatTracker"),
      chips: (character.passives ?? []).map((passive, index) => ({
        key: `${passive.name}-${index}`,
        chip: <PassiveChip passive={passive} size={SizeEnum.S} />,
      })),
    },
  ];

  return (
    <div className={styles["character-summary"]} data-testid={dataTestId}>
      <div className={styles["character-summary__stats"]}>
        <span className={styles["character-summary__ac"]}>
          <span className={styles["character-summary__ac-label"]}>
            <FontAwesomeIcon
              faIcon="shield-halved"
              faIconStyle={FaIconStyleEnum.SOLID}
              aria-hidden
            />
            {translate("stats.ac", "combatTracker")}
          </span>
          <span
            className={styles["character-summary__ac-value"]}
            data-testid="summary-ac"
          >
            {character.ac}
          </span>
        </span>
        {savingThrowAbilities.length > 0 && (
          <div className={styles["character-summary__saving-throws"]}>
            <span className={styles["character-summary__title"]}>
              {translate("stats.savingThrows.name", "combatTracker")}
            </span>
            <div className={styles["character-summary__saving-throw-list"]}>
              {savingThrowAbilities.map((ability) => (
                <span
                  key={ability}
                  className={styles["character-summary__saving-throw"]}
                >
                  <abbr className={styles["character-summary__ability"]}>
                    {translate(`ability.${ability}`, "combatTracker")}
                  </abbr>
                  <span data-testid={`summary-saving-throw-${ability}`}>
                    {formatModifier(character.savingThrows![ability]!)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      {chipLists
        .filter((list) => list.chips.length > 0)
        .map((list) => (
          <section key={list.id} data-testid={`summary-${list.id}`}>
            <h3 className={styles["character-summary__title"]}>{list.title}</h3>
            <ul className={styles["character-summary__chips"]}>
              {list.chips.map(({ key, chip }) => (
                <li key={key}>{chip}</li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
};

export default CharacterSummary;
