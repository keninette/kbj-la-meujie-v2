import { useId } from "react";
import Fieldset, {
  FieldsetChips,
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import TextInput from "@/app/_components/_basics/form/text-input/TextInput";
import NumberInput from "@/app/_components/_basics/form/number-input/NumberInput";
import SelectInput from "@/app/_components/_basics/form/select-input/SelectInput";
import CheckboxInput from "@/app/_components/_basics/form/checkbox-input/CheckboxInput";
import { translate } from "@/app/_dictionaries/dictionnary";
import { CombatConsumable } from "@/app/_lib/types/combat-consumable.type";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ConsumableRechargeEnum } from "@/app/_lib/enums/consumable-recharge.enum";
import {
  consumableFromDraft,
  consumableFromLoot,
  EMPTY_CONSUMABLE_DRAFT,
} from "@/app/combat-tracker/_lib/consumable.helper";
import ConsumableChip from "@/app/combat-tracker/_components/_shared/consumable-chip/ConsumableChip";
import AddItemButton from "../add-item-button/AddItemButton";
import { useNewItem } from "../../_hooks/use-new-item.hook";
import styles from "./consumables-fieldset.module.scss";

type ConsumablesFieldsetProps = {
  consumables: CombatConsumable[];
  onChange: (consumables: CombatConsumable[]) => void;
  /** The items of the imported page's loot, to tick the consumables */
  loot: string[];
};

/**
 * The consumables of a character: their chips (quantity to change, remove
 * button), the loot of the imported page to tick, if any, then the fields to
 * add one
 */
const ConsumablesFieldset = ({
  consumables,
  onChange,
  loot,
}: ConsumablesFieldsetProps) => {
  const lootTitleId = useId();
  const getText = (key: string) => translate(key, "combatTracker");

  const { draft, setDraft, submit, submitOnEnter } = useNewItem(
    EMPTY_CONSUMABLE_DRAFT,
    (newDraft) => {
      const consumable = consumableFromDraft(newDraft);
      if (!consumable) {
        return false;
      }
      onChange([...consumables, consumable]);
      return true;
    },
  );

  const replaceAt = (index: number, consumable: CombatConsumable) =>
    onChange(consumables.map((own, i) => (i === index ? consumable : own)));

  const toggleLootItem = (name: string, isTicked: boolean) =>
    onChange(
      isTicked
        ? [...consumables, consumableFromLoot(name)]
        : consumables.filter((consumable) => consumable.label !== name),
    );

  return (
    <Fieldset title={getText("form.consumables")} titleIcon="flask">
      <FieldsetChips>
        {consumables.map((consumable, index) => (
          <li key={`${consumable.label}-${index}`}>
            <ConsumableChip
              consumable={consumable}
              onQuantityChange={(quantity) =>
                replaceAt(index, { ...consumable, quantity })
              }
              onRemove={() =>
                onChange(consumables.filter((_, i) => i !== index))
              }
            />
          </li>
        ))}
      </FieldsetChips>
      {loot.length > 0 && (
        <div
          role="group"
          aria-labelledby={lootTitleId}
          className={styles["consumables-fieldset__loot"]}
        >
          <span
            id={lootTitleId}
            className={styles["consumables-fieldset__loot-title"]}
          >
            {getText("form.wikiLoot")}
          </span>
          <FieldsetRow>
            {loot.map((name, index) => (
              <CheckboxInput
                key={name}
                id={`consumable-loot-${index}`}
                label={name}
                checked={consumables.some(
                  (consumable) => consumable.label === name,
                )}
                onChange={(event) => toggleLootItem(name, event.target.checked)}
                data-testid={`consumable-loot-${index}`}
              />
            ))}
          </FieldsetRow>
        </div>
      )}
      <FieldsetRow>
        <TextInput
          id="consumableName"
          name="consumableName"
          label={getText("form.consumableName")}
          value={draft.label}
          onChange={(event) =>
            setDraft({ ...draft, label: event.target.value })
          }
          onKeyDown={submitOnEnter}
          data-testid="consumableName"
        />
        <NumberInput
          id="consumableQuantity"
          label={getText("form.consumableQuantity")}
          min={0}
          value={draft.quantity}
          onChange={(event) =>
            setDraft({ ...draft, quantity: event.target.value })
          }
          onKeyDown={submitOnEnter}
          data-testid="consumableQuantity"
        />
        <SelectInput
          id="consumableType"
          label={getText("form.consumableType")}
          value={draft.type}
          onChange={(event) =>
            setDraft({
              ...draft,
              type: event.target.value as ConsumableTypeEnum,
            })
          }
          data-testid="consumableType"
        >
          {Object.values(ConsumableTypeEnum).map((type) => (
            <option key={type} value={type}>
              {getText(`consumable.type.${type}`)}
            </option>
          ))}
        </SelectInput>
        <SelectInput
          id="consumableRecharge"
          label={getText("form.consumableRecharge")}
          value={draft.recharge}
          onChange={(event) =>
            setDraft({
              ...draft,
              recharge: event.target.value as ConsumableRechargeEnum | "",
            })
          }
          data-testid="consumableRecharge"
        >
          <option value="">{getText("consumable.recharge.none")}</option>
          {Object.values(ConsumableRechargeEnum).map((recharge) => (
            <option key={recharge} value={recharge}>
              {getText(`consumable.recharge.${recharge}`)}
            </option>
          ))}
        </SelectInput>
        <AddItemButton
          onClick={submit}
          data-testid="consumableName-add-button"
        />
      </FieldsetRow>
    </Fieldset>
  );
};

export default ConsumablesFieldset;
