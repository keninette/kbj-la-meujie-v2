import { useId } from "react";
import Fieldset, {
  FieldsetChips,
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import TextInput from "@/app/_components/_basics/form/text-input/TextInput";
import CheckboxInput from "@/app/_components/_basics/form/checkbox-input/CheckboxInput";
import Chip from "@/app/_components/_basics/chip/Chip";
import { translate } from "@/app/_dictionaries/dictionnary";
import AddItemButton from "../add-item-button/AddItemButton";
import { useNewItem } from "../../_hooks/use-new-item.hook";
import styles from "./text-list-fieldset.module.scss";

type TextListFieldsetProps = {
  title: string;
  titleIcon?: string;
  /** Also the input's test id, and the base of the button's and the items' ones */
  inputId: string;
  inputLabel: string;
  items: string[];
  onChange: (items: string[]) => void;
  /** Names to tick to add them, e.g. the loot of the imported page */
  suggestions: string[];
  suggestionsTitle: string;
  isHighlighted?: boolean;
};

/**
 * A list of names (usable objects...): removable chips, the suggestions to
 * tick, if any, then an input to add one
 */
const TextListFieldset = ({
  title,
  titleIcon,
  inputId,
  inputLabel,
  items,
  onChange,
  suggestions,
  suggestionsTitle,
  isHighlighted,
}: TextListFieldsetProps) => {
  const suggestionsTitleId = useId();
  const { draft, setDraft, submit, submitOnEnter } = useNewItem("", (name) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return false;
    }
    onChange([...items, trimmedName]);
    return true;
  });

  return (
    <Fieldset title={title} titleIcon={titleIcon} isHighlighted={isHighlighted}>
      <FieldsetChips>
        {items.map((item, index) => (
          <li key={`${item}-${index}`}>
            <Chip
              label={item}
              deleteAction={{
                onClick: () => onChange(items.filter((_, i) => i !== index)),
                tooltip: translate("form.remove", "combatTracker"),
              }}
              data-testid={`${inputId}-item-${index}`}
            />
          </li>
        ))}
      </FieldsetChips>
      {suggestions.length > 0 && (
        <div
          role="group"
          aria-labelledby={suggestionsTitleId}
          className={styles["text-list-fieldset__suggestions"]}
        >
          <span
            id={suggestionsTitleId}
            className={styles["text-list-fieldset__suggestions-title"]}
          >
            {suggestionsTitle}
          </span>
          <FieldsetRow>
            {suggestions.map((suggestion, index) => (
              <CheckboxInput
                key={suggestion}
                id={`${inputId}-suggestion-${index}`}
                label={suggestion}
                checked={items.includes(suggestion)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...items, suggestion]
                      : items.filter((item) => item !== suggestion),
                  )
                }
                data-testid={`${inputId}-suggestion-${index}`}
              />
            ))}
          </FieldsetRow>
        </div>
      )}
      <FieldsetRow>
        <TextInput
          id={inputId}
          name={inputId}
          label={inputLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={submitOnEnter}
          data-testid={inputId}
        />
        <AddItemButton onClick={submit} data-testid={`${inputId}-add-button`} />
      </FieldsetRow>
    </Fieldset>
  );
};

export default TextListFieldset;
