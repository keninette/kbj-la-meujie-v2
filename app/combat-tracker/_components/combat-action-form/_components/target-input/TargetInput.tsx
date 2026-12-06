import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import { translate } from "@/app/_dictionaries/dictionnary";
import SelectInput from "@/app/_components/_basics/form/select-input/SelectInput";
import type { SelectHTMLAttributes } from "react";

type TargetInputProps = SelectHTMLAttributes<HTMLSelectElement> & {
  inputName: string;
  characters: CombatCharacter[];
};

/** One target, picked among the characters: registered, or controlled */
export const TargetInput = ({
  inputName,
  characters,
  ...selectProps
}: TargetInputProps) => (
  <SelectInput
    id={inputName}
    label={translate("combatAction.target", "combatTracker")}
    {...selectProps}
    data-testid={inputName}
  >
    <option value="">-</option>
    {characters.map((character) => (
      <option key={character.id} value={character.id}>
        {character.name}
      </option>
    ))}
  </SelectInput>
);

export default TargetInput;
