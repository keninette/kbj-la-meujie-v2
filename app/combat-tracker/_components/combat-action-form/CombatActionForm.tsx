import { createId } from "@/app/combat-tracker/_lib/create-id";
import { useId, useState } from "react";
import CustomDrawer from "@/app/_components/_basics/custom-drawer/CustomDrawer";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import {
  applyCombatActionFormValues,
  describeCombatActionFormValues,
  spellUsedFromAction,
  type CombatActionFormValues,
} from "@/app/combat-tracker/_components/combat-action-form/combat-action-form.helper";
import SubmitButton from "@/app/_components/_basics/form/submit-button/SubmitButton";
import { translate } from "@/app/_dictionaries/dictionnary";
import AttackFieldset from "./_components/AttackFieldset";
import HealFieldset from "./_components/HealFieldset";
import ReanimateFieldset from "./_components/ReanimateFieldset";
import ReviveFieldset from "./_components/ReviveFieldset";
import SpellFieldset from "./_components/SpellFieldset";
import ConditionFieldset from "./_components/ConditionFieldset";
import { EMPTY_CONDITION_DRAFT } from "@/app/combat-tracker/_lib/combat-condition.helper";
import styles from "./combat-action-form.module.scss";

type CombatActionFormProps = {
  /** Shown in a drawer, with the save button always visible at the bottom */
  isOpened: boolean;
  onClose: () => void;
  title: string;
  characters: CombatCharacter[];
  selectedCharacter: CombatCharacter;
  onCharactersChange: (characters: CombatCharacter[]) => void;
  onHistoryEdited: (historyEntry: string[]) => void;
  currentTurn?: number;
  /** The action played, clicked in the character's actions: pre-fills its fieldset */
  playedAction?: CombatAction;
};

const CombatActionForm = ({
  isOpened,
  onClose,
  title,
  characters,
  selectedCharacter,
  onCharactersChange,
  onHistoryEdited,
  currentTurn,
  playedAction,
}: CombatActionFormProps) => {
  const formId = useId();
  const dyingCharacters = characters.filter((character) => character.isDying);
  const deadCharacters = characters.filter((character) => character.isDead);
  const spellUsed =
    playedAction &&
    spellUsedFromAction(playedAction, selectedCharacter.actionResourcesLeft);
  const formMethods = useForm<CombatActionFormValues>({
    defaultValues: {
      attackTargetId: "",
      attackDamage: 0,
      healTargetId: "",
      healAmount: 0,
      spellUsedName: "",
      spellUsedLevel: null,
      spellUsedAmount: 1,
      ...spellUsed,
      inflictedConditionTargetId: "",
      inflictedCondition: EMPTY_CONDITION_DRAFT,
      reviveTargetId: "",
      reanimateTargetId: "",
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

    if (result.missingAttackTargetId) {
      console.error("attack target not found", result.missingAttackTargetId);
    }
    if (result.hasChanges) {
      onCharactersChange(result.characters);
    }

    if (historyEntries.length > 0) {
      onHistoryEdited(historyEntries);
    }
  });

  return (
    <CustomDrawer
      isOpened={isOpened}
      onClose={onClose}
      title={title}
      actions={
        <SubmitButton
          label={translate("form.save", "combatTracker")}
          disabled={isSubmitted}
          form={formId}
        />
      }
    >
      <FormProvider {...formMethods}>
        {/* The save button is in the drawer actions: it submits it by its id */}
        <form
          id={formId}
          className={styles["combat-action-form"]}
          onSubmit={onSubmit}
        >
          {dyingCharacters.length > 0 && (
            <ReviveFieldset characters={dyingCharacters} />
          )}
          {deadCharacters.length > 0 && (
            <ReanimateFieldset characters={deadCharacters} />
          )}
          <AttackFieldset characters={characters} />
          <HealFieldset characters={characters} />
          <SpellFieldset
            selectedCharacter={selectedCharacter}
            spellUsed={spellUsed ?? undefined}
          />
          <ConditionFieldset characters={characters} />
          {historyEntries.length > 0 && (
            <ul className={styles["combat-action-form__history"]}>
              {historyEntries.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          )}
        </form>
      </FormProvider>
    </CustomDrawer>
  );
};

export default CombatActionForm;
