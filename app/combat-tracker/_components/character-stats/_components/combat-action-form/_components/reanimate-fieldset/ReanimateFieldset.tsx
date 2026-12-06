import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import TargetsInput from "../targets-input/TargetsInput";

type ReanimateFieldsetProps = {
  /** The dead characters */
  characters: CombatCharacter[];
};

const ReanimateFieldset = ({ characters }: ReanimateFieldsetProps) => (
  <Fieldset
    title={translate("combatAction.reanimateTitle", "combatTracker")}
    titleIcon="heart-pulse"
  >
    <TargetsInput name="reanimateTargetIds" characters={characters} />
  </Fieldset>
);

export default ReanimateFieldset;
