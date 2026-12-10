"use client";

import { Icon } from "neth-web-ui-components";
import { NethChat } from "neth-web-ui-chat";
import { usePreferences } from "@/features/preferences/Preferences";

export default function ChatPage() {
  const {locale} = usePreferences();
  return <NethChat locale={locale} Icon={Icon} headingLevel={1} />;
}
