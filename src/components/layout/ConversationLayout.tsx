import { createContext, useContext } from "react";

export const ConversationLayoutContext = createContext<(open: boolean) => void>(() => {});
export const useConversationLayout = () => useContext(ConversationLayoutContext);