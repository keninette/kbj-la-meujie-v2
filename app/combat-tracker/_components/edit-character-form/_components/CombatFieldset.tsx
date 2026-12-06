import Fieldset, {
  FieldsetGrid,
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import NumberInput from "@/app/_components/_basics/form/number-input/NumberInput";
import CheckboxInput from "@/app/_components/_basics/form/checkbox-input/CheckboxInput";
import { translate } from "@/app/_dictionaries/dictionnary";
import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import { WikiImportedField } from "@/app/combat-tracker/_lib/bg3-wiki/merge-wiki-character";

type CombatFieldsetProps = {
  character: CombatCharacter | null;
  initiativeRoll: number;
  onInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Highlight of a field filled by the wiki import, if any */
  isImported: (field: WikiImportedField) => boolean;
};

const CombatFieldset = ({
  character,
  initiativeRoll,
  onInputChange,
  isImported,
}: CombatFieldsetProps) => (
  <Fieldset
    title={translate("form.combat", "combatTracker")}
    titleIcon="shield-halved"
  >
    <FieldsetGrid>
      <NumberInput
        id="hp"
        name="hp"
        label={translate("form.hp", "combatTracker")}
        value={character?.hp ?? 0}
        onChange={onInputChange}
        isHighlighted={isImported("hp")}
        data-testid="hp"
      />
      <NumberInput
        id="maxHp"
        name="maxHp"
        label={translate("form.maxHp", "combatTracker")}
        min="1"
        value={character?.maxHp ?? 0}
        onChange={onInputChange}
        isHighlighted={isImported("maxHp")}
        data-testid="maxHp"
      />
      <NumberInput
        id="tempHp"
        name="tempHp"
        label={translate("form.tempHp", "combatTracker")}
        value={character?.tempHp ?? 0}
        onChange={onInputChange}
        data-testid="tempHp"
      />
      <NumberInput
        id="ac"
        name="ac"
        label={translate("form.ac", "combatTracker")}
        value={character?.ac ?? 0}
        onChange={onInputChange}
        isHighlighted={isImported("ac")}
        data-testid="ac"
      />
      <NumberInput
        id="initiativeRoll"
        name="initiativeRoll"
        label={translate("form.initiativeRoll", "combatTracker")}
        value={initiativeRoll}
        onChange={onInputChange}
        data-testid="initiativeRoll"
      />
      <NumberInput
        id="movement"
        name="movement"
        label={translate("form.movement", "combatTracker")}
        min="0"
        step="0.5"
        value={character?.movement ?? ""}
        onChange={onInputChange}
        isHighlighted={isImported("movement")}
        data-testid="movement"
      />
      <NumberInput
        id="proficiencyBonus"
        name="proficiencyBonus"
        label={translate("form.proficiencyBonus", "combatTracker")}
        value={character?.proficiencyBonus ?? ""}
        onChange={onInputChange}
        isHighlighted={isImported("proficiencyBonus")}
        data-testid="proficiencyBonus"
      />
      <NumberInput
        id="alternativeHp"
        name="alternativeHp"
        label={translate("form.alternativeHp", "combatTracker")}
        value={character?.alternativeHp ?? 0}
        onChange={onInputChange}
        data-testid="alternativeHp"
      />
      <NumberInput
        id="maxAlternativeHp"
        name="maxAlternativeHp"
        label={translate("form.maxAlternativeHp", "combatTracker")}
        value={character?.maxAlternativeHp || ""}
        placeholder={
          character?.alternativeHp ? String(character.alternativeHp) : undefined
        }
        onChange={onInputChange}
        data-testid="maxAlternativeHp"
      />
    </FieldsetGrid>
    {/* An NPC's death only follows its HP */}
    {(character?.isDying || (character?.isDead && !character.isNpc)) && (
      <FieldsetRow>
        <CheckboxInput
          id="isDead"
          name="isDead"
          label={translate("form.isDead", "combatTracker")}
          checked={character?.isDead || false}
          onChange={onInputChange}
          data-testid="isDead"
        />
      </FieldsetRow>
    )}
  </Fieldset>
);

export default CombatFieldset;
