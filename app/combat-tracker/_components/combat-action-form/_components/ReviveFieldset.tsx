import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset, {
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import { useFormContext } from "react-hook-form";
import type { CombatActionFormValues } from "../combat-action-form.helper";
import TargetInput from "./TargetInput";

type ReviveFieldsetProps = {
  /** The dying characters */
  characters: CombatCharacter[];
};

const ReviveFieldset = ({ characters }: ReviveFieldsetProps) => {
  const { register } = useFormContext<CombatActionFormValues>();

  return (
    <Fieldset
      title={translate("combatAction.reviveTitle", "combatTracker")}
      titleIcon="hand-holding-medical"
    >
      <FieldsetRow>
        <TargetInput
          characters={characters}
          registration={register("reviveTargetId")}
          inputName="reviveTargetId"
        />
      </FieldsetRow>
    </Fieldset>
  );
};

export default ReviveFieldset;
