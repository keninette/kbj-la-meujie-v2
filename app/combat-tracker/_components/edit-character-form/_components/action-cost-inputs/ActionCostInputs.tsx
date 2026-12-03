import SelectInput from "@/app/_components/_basics/form/select-input/SelectInput";
import { translate } from "@/app/_dictionaries/dictionnary";
import {
  ACTION_GROUPS,
  ActionGroup,
  getActionResource,
  getActionType,
  withActionResource,
  withActionType,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import { getActionResourceName } from "@/app/combat-tracker/_lib/action-resource.helper";

type ActionCostInputsProps = {
  costs: string[];
  /** The character's resources, by id: the ones an action can spend */
  actionResources: Record<string, number>;
  onChange: (costs: string[]) => void;
};

/**
 * The type of an action being added (action, bonus action, reaction) and the
 * resource it spends. Its other costs (the movement…) are kept.
 */
const ActionCostInputs = ({
  costs,
  actionResources,
  onChange,
}: ActionCostInputsProps) => {
  const type = getActionType(costs);
  const resource = getActionResource(costs);
  // An imported action may spend a resource the character doesn't have
  const resourceIds = [
    ...new Set([
      ...Object.keys(actionResources),
      ...(resource ? [resource] : []),
    ]),
  ];

  return (
    <>
      <SelectInput
        id="actionType"
        label={translate("actionCost.type", "combatTracker")}
        value={type}
        onChange={(event) =>
          onChange(withActionType(costs, event.target.value as ActionGroup))
        }
        data-testid="actionType"
      >
        {ACTION_GROUPS.map((type) => (
          <option key={type} value={type}>
            {translate(`actions.cost.${type}`, "combatTracker")}
          </option>
        ))}
      </SelectInput>
      <SelectInput
        id="actionResource"
        label={translate("actionCost.resource", "combatTracker")}
        value={resource ?? ""}
        // With the type shown, which a new action doesn't have yet
        onChange={(event) =>
          onChange(
            withActionType(
              withActionResource(costs, event.target.value || undefined),
              type,
            ),
          )
        }
        data-testid="actionResource"
      >
        <option value="">
          {translate("actionCost.noResource", "combatTracker")}
        </option>
        {resourceIds.map((id) => (
          <option key={id} value={id}>
            {getActionResourceName(id)}
          </option>
        ))}
      </SelectInput>
    </>
  );
};

export default ActionCostInputs;
