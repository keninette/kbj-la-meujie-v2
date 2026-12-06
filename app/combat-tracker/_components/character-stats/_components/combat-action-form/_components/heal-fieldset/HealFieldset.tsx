import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset from "@/app/_components/_basics/form/fieldset/Fieldset";
import NumberInput from "@/app/_components/_basics/form/number-input/NumberInput";
import { translate } from "@/app/_dictionaries/dictionnary";
import { useFormContext } from "react-hook-form";
import type { CombatActionFormValues } from "../../combat-action-form.helper";
import TargetsInput from "../targets-input/TargetsInput";

type HealFieldsetProps = {
  characters: CombatCharacter[];
};

const HealFieldset = ({ characters }: HealFieldsetProps) => {
  const { register } = useFormContext<CombatActionFormValues>();

  return (
    <Fieldset
      title={translate("combatAction.heal", "combatTracker")}
      titleIcon="heart"
    >
      <TargetsInput name="healTargetIds" characters={characters}>
        <NumberInput
          id="healAmount"
          label={translate("combatAction.healAmount", "combatTracker")}
          min="0"
          {...register("healAmount", {
            setValueAs: (value) => (value === "" ? 0 : Number(value)),
          })}
          data-testid="healAmount"
        />
      </TargetsInput>
    </Fieldset>
  );
};

export default HealFieldset;
