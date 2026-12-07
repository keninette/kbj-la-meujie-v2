import { createId } from "@/app/combat-tracker/_lib/create-id";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import {
  applyCombatActionFormValues,
  describeCombatActionFormValues,
  inflictedConditionFromAction,
  spellUsedFromAction,
  type CombatActionFormValues,
} from "./combat-action-form.helper";
import SubmitButton from "@/app/_components/_basics/form/submit-button/SubmitButton";
import { translate } from "@/app/_dictionaries/dictionnary";
import AttackFieldset from "./_components/attack-fieldset/AttackFieldset";
import HealFieldset from "./_components/heal-fieldset/HealFieldset";
import ReanimateFieldset from "./_components/reanimate-fieldset/ReanimateFieldset";
import ReviveFieldset from "./_components/revive-fieldset/ReviveFieldset";
import SpellFieldset from "./_components/spell-fieldset/SpellFieldset";
import ConditionFieldset from "./_components/condition-fieldset/ConditionFieldset";
import RemoveConditionsFieldset from "./_components/remove-conditions-fieldset/RemoveConditionsFieldset";
import { EMPTY_CONDITION_DRAFT } from "@/app/combat-tracker/_lib/combat-condition.helper";
import styles from "./combat-action-form.module.scss";

type CombatActionFormProps = {
  characters: CombatCharacter[];
  selectedCharacter: CombatCharacter;
  onCharactersChange: (characters: CombatCharacter[]) => void;
  onHistoryEdited: (historyEntry: string[]) => void;
  currentTurn?: number;
  /** The action played, clicked in the character's actions: pre-fills its
   * spell and condition fieldsets */
  playedAction?: CombatAction;
};

const CombatActionForm = ({
  characters,
  selectedCharacter,
  onCharactersChange,
  onHistoryEdited,
  currentTurn,
  playedAction,
}: CombatActionFormProps) => {
  const deadCharacters = characters.filter((character) => character.isDead);
  // The dead can only be reanimated
  const livingCharacters = characters.filter((character) => !character.isDead);
  const dyingCharacters = livingCharacters.filter(
    (character) => character.isDying,
  );
  const charactersWithConditions = livingCharacters.filter(
    (character) => (character.conditions ?? []).length > 0,
  );
  const spellUsed =
    playedAction &&
    spellUsedFromAction(playedAction, selectedCharacter.actionResourcesLeft);
  const formMethods = useForm<CombatActionFormValues>({
    defaultValues: {
      attackTargetIds: [],
      attackDamage: 0,
      healTargetIds: [],
      healAmount: 0,
      spellUsedName: "",
      spellUsedLevel: null,
      spellUsedAmount: 1,
      ...spellUsed,
      spellUsedTargetIds: [],
      inflictedConditionTargetIds: [],
      inflictedCondition:
        (playedAction && inflictedConditionFromAction(playedAction)) ??
        EMPTY_CONDITION_DRAFT,
      removedConditionsTargetId: "",
      removedConditionIds: [],
      reviveTargetIds: [],
      reanimateTargetIds: [],
    },
  });
  const { control, handleSubmit } = formMethods;
  // What saving will apply, updated as the fieldsets are filled
  const historyEntries = useWatch({
    control,
    compute: (values) =>
      describeCombatActionFormValues(
        values,
        characters,
        selectedCharacter.name,
      ),
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onSubmit = handleSubmit((formValues) => {
    if (isSubmitted) {
      return;
    }
    setIsSubmitted(true);
    const result = applyCombatActionFormValues(
      characters,
      selectedCharacter.id,
      formValues,
      createId,
      currentTurn,
    );

    if (result.missingAttackTargetIds.length > 0) {
      console.error("attack targets not found", result.missingAttackTargetIds);
    }
    if (result.hasChanges) {
      onCharactersChange(result.characters);
    }

    if (historyEntries.length > 0) {
      onHistoryEdited(historyEntries);
    }
  });

  return (
    <FormProvider {...formMethods}>
      <form className={styles["combat-action-form"]} onSubmit={onSubmit}>
        {dyingCharacters.length > 0 && (
          <ReviveFieldset characters={dyingCharacters} />
        )}
        {deadCharacters.length > 0 && (
          <ReanimateFieldset characters={deadCharacters} />
        )}
        <AttackFieldset characters={livingCharacters} />
        <HealFieldset characters={livingCharacters} />
        <SpellFieldset
          characters={livingCharacters}
          selectedCharacter={selectedCharacter}
          spellUsed={spellUsed ?? undefined}
        />
        <ConditionFieldset characters={livingCharacters} />
        {charactersWithConditions.length > 0 && (
          <RemoveConditionsFieldset characters={charactersWithConditions} />
        )}
        {historyEntries.length > 0 && (
          <ul className={styles["combat-action-form__history"]}>
            {historyEntries.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        )}
        {/* Always visible at the bottom, however long the form is */}
        <footer className={styles["combat-action-form__actions"]}>
          <SubmitButton
            label={translate("form.save", "combatTracker")}
            disabled={isSubmitted}
          />
        </footer>
      </form>
    </FormProvider>
  );
};

export default CombatActionForm;
