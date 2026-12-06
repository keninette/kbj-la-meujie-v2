import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import { Controller, useFormContext } from "react-hook-form";
import ConditionInputs from "@/app/combat-tracker/_components/_subcomponents/condition-inputs/ConditionInputs";
import type { CombatActionFormValues } from "../../combat-action-form.helper";
import TargetsInput from "../targets-input/TargetsInput";

type ConditionFieldsetProps = {
  characters: CombatCharacter[];
};

const ConditionFieldset = ({ characters }: ConditionFieldsetProps) => {
  const { control } = useFormContext<CombatActionFormValues>();

  return (
    <Fieldset
      title={translate("combatAction.conditions", "combatTracker")}
      titleIcon="fire-flame-curved"
    >
      <TargetsInput
        name="inflictedConditionTargetIds"
        characters={characters}
      />
      <Controller
        name="inflictedCondition"
        control={control}
        render={({ field }) => (
          <ConditionInputs draft={field.value} onDraftChange={field.onChange} />
        )}
      />
    </Fieldset>
  );
};

export default ConditionFieldset;
