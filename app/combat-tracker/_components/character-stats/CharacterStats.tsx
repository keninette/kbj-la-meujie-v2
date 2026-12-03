import { cx } from "@/app/_lib/class-names";
import { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import { CombatAction } from "@/app/_lib/types/combat-action.type";
import styles from "./character-stats.module.scss";
import { useId, useState } from "react";
import CombatActionForm from "../combat-action-form/CombatActionForm";
import { translate } from "@/app/_dictionaries/dictionnary";
import ContainerBox from "@/app/_components/_basics/container-box/ContainerBox";
import IdentitySection from "./_components/identity-section/IdentitySection";
import StatsSection from "./_components/stats-section/StatsSection";
import ChipListSection from "./_components/chip-list-section/ChipListSection";
import PassivesSection from "./_components/passives-section/PassivesSection";
import ActionsSection from "./_components/actions-section/ActionsSection";
import ConditionsSection from "./_components/conditions-section/ConditionsSection";

type CharacterStatsProps = {
  characters?: CombatCharacter[];
  selectedCharacter: CombatCharacter;
  onCharacterChange: (character: CombatCharacter) => void;
  onCharactersChange: (characters: CombatCharacter[]) => void;
  onHistoryEdited: (historyEntry: string[]) => void;
  isCombatOngoing: boolean;
  currentTurn?: number;
  onEdit?: (character: CombatCharacter) => void;
  onDeactivate?: (character: CombatCharacter) => void;
  [key: string]: unknown;
};

const CharacterStats = ({
  selectedCharacter,
  characters,
  onCharacterChange,
  onCharactersChange,
  onHistoryEdited,
  isCombatOngoing,
  currentTurn,
  onEdit,
  onDeactivate,
  ...restProps
}: CharacterStatsProps) => {
  const [isDrawerOpened, setIsDrawerOpened] = useState(false);
  // Changed on each opening: remounts the form, which clears it
  const [drawerOpeningCount, setDrawerOpeningCount] = useState(0);
  const [playedAction, setPlayedAction] = useState<CombatAction>();
  const nameId = useId();
  const canPlay =
    isCombatOngoing && !selectedCharacter.isDying && !selectedCharacter.isDead;

  const openDrawer = (action?: CombatAction) => {
    setPlayedAction(action);
    setIsDrawerOpened(true);
    setDrawerOpeningCount((count) => count + 1);
  };

  const updateCharacter = (updatedCharacter: CombatCharacter) => {
    onCharacterChange(updatedCharacter);
  };

  // After the third success, the character is stabilized: nothing changes until helped by other character
  const onDeathSaveSuccess = () => {
    updateCharacter({
      ...selectedCharacter,
      deathSaveThrowsLeft: Math.max(
        selectedCharacter.deathSaveThrowsLeft - 1,
        0,
      ),
    });
  };

  // A single failed death saving throw is enough to die
  const onDeathSaveFail = () => {
    updateCharacter({
      ...selectedCharacter,
      isDead: true,
      isDying: false,
      deathSaveThrowsLeft: 3,
    });
  };

  const onRemoveCondition = (conditionId: string) => {
    const conditionToRemove = (selectedCharacter.conditions ?? []).find(
      (condition) => condition.id === conditionId,
    );
    if (!conditionToRemove) {
      return;
    }

    const updatedCharacter = {
      ...selectedCharacter,
      conditions: (selectedCharacter.conditions ?? []).filter(
        (condition) => condition.id !== conditionId,
      ),
    };

    onHistoryEdited([
      translate("history.removeCondition", "combatTracker", {
        character: selectedCharacter.name,
        condition: conditionToRemove.name,
      }),
    ]);
    updateCharacter(updatedCharacter);
  };

  return (
    <>
      <ContainerBox
        as="section"
        aria-labelledby={nameId}
        className={cx(
          styles["character-stats"],
          selectedCharacter.isDead
            ? styles["character-stats--disabled-like"]
            : undefined,
        )}
        {...restProps}
      >
        <IdentitySection
          character={selectedCharacter}
          nameId={nameId}
          isCombatOngoing={isCombatOngoing}
          onPlay={() => openDrawer()}
          onEdit={onEdit}
          onDeactivate={onDeactivate}
        />
        <div className={styles["character-stats__content"]}>
          <StatsSection
            character={selectedCharacter}
            onDeathSaveSuccess={
              isCombatOngoing ? onDeathSaveSuccess : undefined
            }
            onDeathSaveFail={isCombatOngoing ? onDeathSaveFail : undefined}
          />
          <PassivesSection passives={selectedCharacter.passives} />
          <ActionsSection
            actions={selectedCharacter.actions}
            actionResourcesLeft={selectedCharacter.actionResourcesLeft}
            onPlayAction={canPlay ? openDrawer : undefined}
          />
          <ConditionsSection
            conditions={selectedCharacter.conditions}
            onRemoveCondition={onRemoveCondition}
          />
          <ChipListSection
            title={translate("stats.usableObjects", "combatTracker")}
            items={selectedCharacter.usableObjects}
            data-testid="character-consumables"
          />
        </div>
      </ContainerBox>
      <CombatActionForm
        key={drawerOpeningCount}
        isOpened={isDrawerOpened}
        onClose={() => setIsDrawerOpened(false)}
        title={translate("combatAction.turnTitle", "combatTracker", {
          character: selectedCharacter.name,
        })}
        characters={characters ?? []}
        selectedCharacter={selectedCharacter}
        onCharactersChange={(updatedCharacters) => {
          onCharactersChange(updatedCharacters);
          setIsDrawerOpened(false);
        }}
        onHistoryEdited={onHistoryEdited}
        currentTurn={currentTurn}
        action={playedAction}
      />
    </>
  );
};

export default CharacterStats;
