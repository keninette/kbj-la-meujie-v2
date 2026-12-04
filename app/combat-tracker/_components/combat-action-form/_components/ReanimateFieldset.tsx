import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset, {
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import { useFormContext } from "react-hook-form";
import type { CombatActionFormValues } from "../combat-action-form.helper";
import TargetInput from "./TargetInput";

type ReanimateFieldsetProps = {
  /** The dead characters */
  characters: CombatCharacter[];
};

const ReanimateFieldset = ({ characters }: ReanimateFieldsetProps) => {
  const { register } = useFormContext<CombatActionFormValues>();

  return (
    <Fieldset
      title={translate("combatAction.reanimateTitle", "combatTracker")}
      titleIcon="heart-pulse"
    >
      <FieldsetRow>
        <TargetInput
          characters={characters}
          registration={register("reanimateTargetId")}
          inputName="reanimateTargetId"
        />
      </FieldsetRow>
    </Fieldset>
  );
};

export default ReanimateFieldset;
