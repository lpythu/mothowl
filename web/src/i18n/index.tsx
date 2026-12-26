import { useLocale } from "@acahti/host/i18n";
import { createContext, type ReactNode, useCallback, useContext } from "react";

import en from "./en.json";
import zh from "./zh.json";

export type MessageKey = keyof typeof en;

const DICTS: Record<"en" | "zh", Record<MessageKey, string>> = {
  en,
  zh,
};

type Translator = (key: MessageKey, vars?: Record<string, string | number>) => string;

const I18nCtx = createContext<Translator>((key) => en[key] ?? key);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const dict = locale === "zh" ? DICTS.zh : DICTS.en;
  const t = useCallback<Translator>(
    (key, vars) => {
      let msg = dict[key] ?? en[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          msg = msg.replaceAll(`{${k}}`, String(v));
        }
      }
      return msg;
    },
    [dict],
  );
  return <I18nCtx.Provider value={t}>{children}</I18nCtx.Provider>;
}

export function useT(): Translator {
  return useContext(I18nCtx);
}
