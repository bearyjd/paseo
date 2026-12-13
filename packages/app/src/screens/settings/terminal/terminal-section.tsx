import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { useTranslation } from "react-i18next";
import { SettingsCard, SettingsRow, SettingsSection } from "@/components/settings";
import { FormTextInput } from "@/components/ui/form-field";
import { Switch } from "@/components/ui/switch";
import { parseTerminalScrollbackLines, useAppSettings } from "@/hooks/use-settings";

export function TerminalSection() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useAppSettings();
  const [scrollbackValue, setScrollbackValue] = useState(String(settings.terminalScrollbackLines));

  const handleChangeText = useCallback((value: string) => {
    setScrollbackValue(value.replace(/[^\d]/g, ""));
  }, []);

  const commitScrollback = useCallback(() => {
    const nextValue =
      parseTerminalScrollbackLines(scrollbackValue) ?? settings.terminalScrollbackLines;
    setScrollbackValue(String(nextValue));
    if (nextValue !== settings.terminalScrollbackLines) {
      void updateSettings({ terminalScrollbackLines: nextValue });
    }
  }, [scrollbackValue, settings.terminalScrollbackLines, updateSettings]);

  const handleKeyboardLearningChange = useCallback(
    (terminalKeyboardLearning: boolean) => void updateSettings({ terminalKeyboardLearning }),
    [updateSettings],
  );

  useEffect(() => {
    setScrollbackValue(String(settings.terminalScrollbackLines));
  }, [settings.terminalScrollbackLines]);

  return (
    <SettingsSection title={t("settings.sections.terminal")}>
      <SettingsCard>
        <SettingsRow
          label={t("settings.general.terminalScrollback.label")}
          hint={t("settings.general.terminalScrollback.description")}
        >
          <FormTextInput
            initialValue={scrollbackValue}
            onChangeText={handleChangeText}
            onBlur={commitScrollback}
            onSubmitEditing={commitScrollback}
            keyboardType="number-pad"
            inputMode="numeric"
            selectTextOnFocus
            frameStyle={styles.scrollbackFrame}
            inputStyle={styles.scrollbackInput}
            accessibilityLabel={t("settings.general.terminalScrollback.accessibilityLabel")}
          />
        </SettingsRow>
        {Platform.OS === "android" ? (
          <SettingsRow
            label={t("settings.general.terminalKeyboardLearning.label")}
            hint={t("settings.general.terminalKeyboardLearning.description")}
          >
            <Switch
              value={settings.terminalKeyboardLearning}
              onValueChange={handleKeyboardLearningChange}
              accessibilityLabel={t("settings.general.terminalKeyboardLearning.label")}
              testID="terminal-keyboard-learning-toggle"
            />
          </SettingsRow>
        ) : null}
      </SettingsCard>
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  scrollbackFrame: {
    width: 112,
  },
  scrollbackInput: {
    textAlign: "right",
  },
});
