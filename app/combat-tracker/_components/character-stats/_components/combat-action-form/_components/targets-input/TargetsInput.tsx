import type { ReactNode } from "react";
import { useController } from "react-hook-form";
import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import {
  FieldsetChips,
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import Chip from "@/app/_components/_basics/chip/Chip";
import { translate } from "@/app/_dictionaries/dictionnary";
import type {
  CombatActionFormValues,
  TargetIdsField,
} from "../../combat-action-form.helper";
import TargetInput from "../target-input/TargetInput";

type TargetsInputProps = {
  name: TargetIdsField;
  characters: CombatCharacter[];
  /** The other fields of the target's row, e.g. the damage */
  children?: ReactNode;
};

/**
 * Several targets: each one picked joins the chips below, and is no longer
 * offered. The select then goes back to "-".
 */
const TargetsInput = ({ name, characters, children }: TargetsInputProps) => {
  const { field } = useController<CombatActionFormValues, TargetIdsField>({
    name,
  });
  const targetIds = field.value;
  const targets = targetIds
    .map((id) => characters.find((character) => character.id === id))
    .filter((target) => target !== undefined);

  return (
    <>
      <FieldsetRow>
        <TargetInput
          inputName={name}
          characters={characters.filter(
            (character) => !targetIds.includes(character.id),
          )}
          value=""
          onChange={(event) =>
            event.target.value &&
            field.onChange([...targetIds, event.target.value])
          }
        />
        {children}
      </FieldsetRow>
      <FieldsetChips>
        {targets.map((target) => (
          <li key={target.id}>
            <Chip
              label={target.name}
              deleteAction={{
                onClick: () =>
                  field.onChange(targetIds.filter((id) => id !== target.id)),
                tooltip: translate("form.remove", "combatTracker"),
              }}
              data-testid={`${name}-${target.id}`}
            />
          </li>
        ))}
      </FieldsetChips>
    </>
  );
};

export default TargetsInput;
