import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import Fieldset from "@/app/_components/_basics/form/fieldset/Fieldset";
import { translate } from "@/app/_dictionaries/dictionnary";
import TargetsInput from "../targets-input/TargetsInput";

type ReviveFieldsetProps = {
  /** The dying characters */
  characters: CombatCharacter[];
};

const ReviveFieldset = ({ characters }: ReviveFieldsetProps) => (
  <Fieldset
    title={translate("combatAction.reviveTitle", "combatTracker")}
    titleIcon="hand-holding-medical"
  >
    <TargetsInput name="reviveTargetIds" characters={characters} />
  </Fieldset>
);

export default ReviveFieldset;
