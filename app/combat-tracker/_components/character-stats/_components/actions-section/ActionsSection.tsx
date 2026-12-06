import Tile from "@/app/_components/_basics/tile/Tile";
import { translate } from "@/app/_dictionaries/dictionnary";
import { CombatAction } from "@/app/_lib/types/combat-action.type";
import {
  ACTION_GROUPS,
  getActionGroup,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import ActionChip from "@/app/combat-tracker/_components/_shared/action-chip/ActionChip";
import ActionCostIcon from "@/app/combat-tracker/_components/_shared/action-cost-icon/ActionCostIcon";
import { hasEnoughResources } from "@/app/combat-tracker/_lib/action-resource.helper";
import styles from "../../character-stats.module.scss";
import ActionResourceChips from "./_components/action-resource-chips/ActionResourceChips";

type ActionsSectionProps = {
  actions?: CombatAction[];
  /** To grey out the actions whose resources have no use left */
  actionResourcesLeft?: Record<string, number>;
  /** Opens the turn form with the action clicked, e.g. during a combat */
  onPlayAction?: (action: CombatAction) => void;
};

/**
 * The actions of the character, one line per group: actions, bonus actions,
 * then reactions, and its resources left next to the title. The actions it
 * hasn't the resources for are greyed out.
 */
const ActionsSection = ({
  actions = [],
  actionResourcesLeft = {},
  onPlayAction,
}: ActionsSectionProps) => {
  const hasResources = Object.keys(actionResourcesLeft).length > 0;
  if (actions.length === 0 && !hasResources) {
    return null;
  }

  // Empty groups are skipped, e.g. no bonus action
  const groups = ACTION_GROUPS.map((group) => ({
    group,
    actions: actions.filter((action) => getActionGroup(action) === group),
  })).filter((column) => column.actions.length > 0);

  return (
    <Tile
      title={translate("stats.actions", "combatTracker")}
      titleAdornment={
        hasResources && (
          <ActionResourceChips actionResourcesLeft={actionResourcesLeft} />
        )
      }
      data-testid="character-actions"
    >
      <div className={styles["character-stats__action-groups"]}>
        {groups.map(({ group, actions: groupActions }) => (
          <section
            key={group}
            className={styles["character-stats__action-group"]}
            data-testid={`action-group-${group}`}
          >
            <h3 className={styles["character-stats__action-group-title"]}>
              <ActionCostIcon cost={{ kind: group, amount: 1 }} />
              {translate(`actions.group.${group}`, "combatTracker")}
            </h3>
            <ul className={styles["character-stats__action-chips"]}>
              {groupActions.map((action, index) => (
                <li
                  key={`${action.name}-${index}`}
                  className={styles["character-stats__action-item"]}
                >
                  <ActionChip
                    action={action}
                    group={group}
                    isDisabled={
                      !hasEnoughResources(action, actionResourcesLeft)
                    }
                    onClick={onPlayAction && (() => onPlayAction(action))}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Tile>
  );
};

export default ActionsSection;
