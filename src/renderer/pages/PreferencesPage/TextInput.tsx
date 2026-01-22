import { actions } from "common/actions";
import { PreferencesState } from "common/types";
import React from "react";
import { useAppDispatch, useAppSelector } from "renderer/hooks/redux";
import Label from "renderer/pages/PreferencesPage/Label";
import styles from "renderer/pages/PreferencesPage/TextInput.module.css";

type StringPreferenceKey = {
  [K in keyof PreferencesState]-?: NonNullable<
    PreferencesState[K]
  > extends string
    ? K
    : never;
}[keyof PreferencesState];

interface Props {
  name: StringPreferenceKey;
  label: string | React.ReactElement;
  placeholder?: string;
}

const TextInput = ({ name, label, placeholder }: Props) => {
  const dispatch = useAppDispatch();
  const value = useAppSelector((rs) => rs.preferences[name]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const trimmed = e.currentTarget.value.trim();
    dispatch(actions.updatePreferences({ [name]: trimmed || undefined }));
  };

  return (
    <Label active={!!value}>
      <div className={styles.inputContainer}>
        <span>{label}</span>
        <input
          className={styles.input}
          type="text"
          value={value || ""}
          placeholder={placeholder}
          onChange={onChange}
        />
      </div>
    </Label>
  );
};

export default TextInput;
