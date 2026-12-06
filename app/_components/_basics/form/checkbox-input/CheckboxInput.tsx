import { cx } from "@/app/_lib/class-names";
import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./checkbox-input.module.scss";

type CheckboxInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "className"
> & {
  id: string;
  /** A text, or an element, e.g. a chip */
  label: ReactNode;
  className?: string;
};

const CheckboxInput = ({
  id,
  label,
  className,
  ...inputProps
}: CheckboxInputProps) => (
  <label htmlFor={id} className={cx(styles["checkbox-input"], className)}>
    <input
      type="checkbox"
      id={id}
      className={styles["checkbox-input__input"]}
      {...inputProps}
    />
    {label}
  </label>
);

export default CheckboxInput;
