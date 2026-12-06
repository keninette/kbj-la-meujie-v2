import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset, {
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import { Controller, useFormContext } from "react-hook-form";
import ConditionInputs from "@/app/combat-tracker/_components/_subcomponents/condition-inputs/ConditionInputs";
import type { CombatActionFormValues } from "../combat-action-form.helper";
import TargetInput from "./TargetInput";

type ConditionFieldsetProps = {
  characters: CombatCharacter[];
};

const ConditionFieldset = ({ characters }: ConditionFieldsetProps) => {
  const { register, control } = useFormContext<CombatActionFormValues>();

  return (
    <Fieldset
      title={translate("combatAction.conditions", "combatTracker")}
      titleIcon="fire-flame-curved"
    >
      <FieldsetRow>
        <TargetInput
          characters={characters}
          registration={register("inflictedConditionTargetId")}
          inputName="inflictedConditionTargetName"
        />
      </FieldsetRow>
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
