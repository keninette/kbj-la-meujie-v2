import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset, {
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import CheckboxInput from "@/app/_components/_basics/form/checkbox-input/CheckboxInput";
import { translate } from "@/app/_dictionaries/dictionnary";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import ConditionChip from "@/app/combat-tracker/_components/_subcomponents/condition-chip/ConditionChip";
import type { CombatActionFormValues } from "../../combat-action-form.helper";
import TargetInput from "../target-input/TargetInput";

type RemoveConditionsFieldsetProps = {
  /** The characters with at least one condition */
  characters: CombatCharacter[];
};

const RemoveConditionsFieldset = ({
  characters,
}: RemoveConditionsFieldsetProps) => {
  const { register, control, setValue } =
    useFormContext<CombatActionFormValues>();
  const targetId = useWatch({ control, name: "removedConditionsTargetId" });
  const conditions =
    characters.find((character) => character.id === targetId)?.conditions ?? [];

  return (
    <Fieldset
      title={translate("combatAction.removeConditionsTitle", "combatTracker")}
      titleIcon="eraser"
    >
      <FieldsetRow>
        <TargetInput
          characters={characters}
          // The ids picked belong to the previous target
          {...register("removedConditionsTargetId", {
            onChange: () => setValue("removedConditionIds", []),
          })}
          inputName="removedConditionsTargetName"
        />
      </FieldsetRow>
      {conditions.length > 0 && (
        <Controller
          name="removedConditionIds"
          control={control}
          render={({ field }) => (
            <FieldsetRow>
              {conditions.map((condition) => (
                <CheckboxInput
                  key={condition.id}
                  id={`removed-condition-${condition.id}`}
                  label={<ConditionChip condition={condition} />}
                  checked={field.value.includes(condition.id)}
                  onChange={(event) =>
                    field.onChange(
                      event.target.checked
                        ? [...field.value, condition.id]
                        : field.value.filter((id) => id !== condition.id),
                    )
                  }
                  data-testid={`removed-condition-${condition.id}`}
                />
              ))}
            </FieldsetRow>
          )}
        />
      )}
    </Fieldset>
  );
};

export default RemoveConditionsFieldset;
